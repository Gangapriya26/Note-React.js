const API = process.env.REACT_APP_API_URL || "http://localhost:8080";

async function call(path, method='GET', body=null, token=null){
  const headers = {};
  if (body) headers['Content-Type']='application/json';
  if (token) headers['Authorization']='Bearer ' + token;
  const res = await fetch(API + path, {
    method, headers, body: body ? JSON.stringify(body) : undefined
  });
  if (res.status === 204) return null;
  const text = await res.text();
  try { return JSON.parse(text); } catch(e) { return text; }
}

export async function register(username, password){
  return call('/api/auth/register','POST',{username,password});
}
export async function login(username,password){
  return call('/api/auth/login','POST',{username,password});
}
export async function getNotes(token){ return call('/api/notes','GET',null,token); }
export async function createNote(token, data){ return call('/api/notes','POST',data,token); }
export async function updateNote(token, id, data){ return call('/api/notes/' + id,'PUT',data,token); }
export async function deleteNote(token, id){ return call('/api/notes/' + id,'DELETE',null,token); }
export async function shareNote(token, id, data){ return call('/api/notes/' + id + '/share','POST',data,token); }
export async function getPublicNote(token){ return call('/api/public/notes/' + token,'GET'); }
