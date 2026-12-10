import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { q } from './db.js';
const secret = () => {
 const value = process.env.JWT_SECRET;
 if (!value || value.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters');
 return value;
};
export const hash = value => crypto.createHash('sha256').update(value).digest('hex');
export async function register({name,email,password,role='dispatcher'}) {
 const normalized = email.toLowerCase().trim();
 if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(normalized) || password?.length < 10) {
  const e = new Error('Provide a name, valid email and password of at least 10 characters'); e.status=400; throw e;
 }
 const count = await q('SELECT count(*)::int AS n FROM users');
 const safeRole = count.rows[0].n === 0 ? 'fleet_admin' : (['dispatcher','driver','warehouse_operator','customer'].includes(role) ? role : 'dispatcher');
 const password_hash = await bcrypt.hash(password, 12);
 try {
  const { rows } = await q('INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,$4) RETURNING id,name,email,role', [name.trim(),normalized,password_hash,safeRole]);
  return issue(rows[0]);
 } catch(e) { if(e.code==='23505'){e.status=409;e.message='An account with this email already exists';} throw e; }
}
function issue(user) {
 const accessToken = jwt.sign({sub:user.id,role:user.role,email:user.email},secret(),{expiresIn:process.env.JWT_ACCESS_TTL||'15m'});
 const refreshToken = crypto.randomBytes(48).toString('base64url');
 return { user, accessToken, refreshToken };
}
export async function login(email,password) {
 const {rows} = await q('SELECT id,name,email,role,password_hash FROM users WHERE email=$1',[email.toLowerCase().trim()]);
 if(!rows[0] || !(await bcrypt.compare(password,rows[0].password_hash))) {const e=new Error('Invalid email or password');e.status=401;throw e;}
 const {password_hash,...user}=rows[0]; return issue(user);
}
export async function persistRefresh(userId, token) {
 await q('INSERT INTO refresh_tokens(user_id,token_hash,expires_at) VALUES($1,$2,now()+($3||\' days\')::interval)',[userId,hash(token),String(Number(process.env.JWT_REFRESH_DAYS||14))]);
}
export async function rotateRefresh(token) {
 const {rows}=await q('SELECT rt.id,rt.user_id,u.name,u.email,u.role FROM refresh_tokens rt JOIN users u ON u.id=rt.user_id WHERE token_hash=$1 AND revoked_at IS NULL AND expires_at>now()',[hash(token)]);
 if(!rows[0]){const e=new Error('Refresh token is invalid or expired');e.status=401;throw e;}
 await q('UPDATE refresh_tokens SET revoked_at=now() WHERE id=$1',[rows[0].id]);
 const {user,...tokens}=issue({id:rows[0].user_id,name:rows[0].name,email:rows[0].email,role:rows[0].role});
 return {user,...tokens};
}
export function auth(req,res,next){
 const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
 try { if(!token) throw new Error(); req.user=jwt.verify(token,secret()); next(); }
 catch { res.status(401).json({error:{message:'Authentication required'}}); }
}
export const allow = (...roles)=>(req,res,next)=>roles.includes(req.user.role)?next():res.status(403).json({error:{message:'Insufficient permissions'}});
