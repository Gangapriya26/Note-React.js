import React, {useState, useEffect} from 'react';
import { login, register, getNotes, createNote, updateNote, deleteNote, shareNote, getPublicNote } from './api';

function App(){
  const [page, setPage] = useState('login'); // login, dashboard, public
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [publicToken, setPublicToken] = useState('');
  const [publicNote, setPublicNote] = useState(null);

  useEffect(()=>{
    if (token) loadNotes();
  }, [token]);

  async function loadNotes(){
    const res = await getNotes(token);
    setNotes(res || []);
    setPage('dashboard');
  }

  async function doLogin(){
    const r = await login(username, password);
    if (r && r.token){
      setToken(r.token);
      localStorage.setItem('token', r.token);
    } else {
      alert('login failed');
    }
  }

  async function doRegister(){
    const r = await register(username, password);
    if (r && r.token){
      setToken(r.token);
      localStorage.setItem('token', r.token);
    } else {
      alert('register failed');
    }
  }

  async function doCreate(){
    await createNote(token, {title, content, isPrivate: true});
    setTitle(''); setContent('');
    loadNotes();
  }

  async function doUpdate(note){
    const newTitle = prompt('title', note.title) || note.title;
    const newContent = prompt('content', note.content) || note.content;
    await updateNote(token, note.id, {title: newTitle, content: newContent, version: note.version});
    loadNotes();
  }

  async function doDelete(id){
    if (!window.confirm('Delete?')) return;
    await deleteNote(token, id);
    loadNotes();
  }

  async function doShare(note){
    const r = await shareNote(token, note.id, {});
    if (r && r.publicUrl){
      alert('Public path: ' + r.publicUrl + "\nUse /s/:token on this app");
    }
  }

  async function loadPublic(){
    const n = await getPublicNote(publicToken);
    setPublicNote(n);
    setPage('public');
  }

  if (page === 'login' && !token) {
    return <div style={{padding:20}}>
      <h2>Notes App - Simple</h2>
      <input placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} /><br/>
      <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} /><br/>
      <button onClick={doLogin}>Login</button>
      <button onClick={doRegister}>Register</button>
      <hr/>
      <input placeholder="public token to view" value={publicToken} onChange={e=>setPublicToken(e.target.value)} />
      <button onClick={loadPublic}>View Public</button>
    </div>;
  }

  if (page === 'public' && publicNote){
    return <div style={{padding:20}}>
      <h2>Public Note</h2>
      <h3>{publicNote.title}</h3>
      <div style={{whiteSpace:'pre-wrap'}}>{publicNote.content}</div>
      <button onClick={()=>setPage('login')}>Back</button>
    </div>;
  }

  return <div style={{padding:20}}>
    <h2>My Notes</h2>
    <div>
      <input placeholder="title" value={title} onChange={e=>setTitle(e.target.value)} />
      <br/>
      <textarea placeholder="content" value={content} onChange={e=>setContent(e.target.value)} />
      <br/>
      <button onClick={doCreate}>Create</button>
      <button onClick={()=>{ setToken(''); localStorage.removeItem('token'); setPage('login'); }}>Logout</button>
    </div>

    <h3>Saved</h3>
    <ul>
      {notes.map(n => (
        <li key={n.id} style={{marginBottom:10}}>
          <b>{n.title}</b> (v{n.version}) <br/>
          <div style={{whiteSpace:'pre-wrap'}}>{n.content}</div>
          <button onClick={()=>doUpdate(n)}>Edit</button>
          <button onClick={()=>doDelete(n.id)}>Delete</button>
          <button onClick={()=>doShare(n)}>Share</button>
        </li>
      ))}
    </ul>
    <hr/>
    <h3>View public note</h3>
    <input placeholder="enter token (ex: abc12345)" value={publicToken} onChange={e=>setPublicToken(e.target.value)} />
    <button onClick={loadPublic}>View</button>
  </div>;
}

export default App;
