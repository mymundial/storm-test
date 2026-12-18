import React from 'react';
import BorderShine from './BorderShine.jsx';
import { Icon } from './Icons.jsx';
import { getPosts, savePost, deletePost, preparePhoto, PERMISSION_TEXT } from './photoStore.js';
import './SharePhotos.css';

function PhotoMenuButton({ icon, label, onClick, disabled }) {
  return <button type="button" className="menu-button" onClick={onClick} disabled={disabled}>
    <Icon name={icon} className="menu-icon" /><span>{label}</span><Icon name="chevron" className="arrow" />
  </button>;
}

export default class SharePhotos extends React.Component {
  state = { screen: 'menu', photo: null, preview: '', permission: false, busy: false, posts: [], loading: false, error: '', activePost: null, cameraReady: false, deleting: false, deleteError: '' };
  camera = React.createRef();
  video = React.createRef();
  cameraStream = null;
  library = React.createRef();
  confirmation = React.createRef();
  viewer = React.createRef();
  title = React.createRef();
  alive = false;
  request = 0;
  locked = false;
  previewUrl = '';
  postUrls = [];

  componentDidMount() { this.alive = true; }
  componentWillUnmount() {
    this.alive = false;
    this.request++;
    this.stopCamera();
    this.releasePreview();
    this.releasePosts();
  }
  releasePreview = () => { if (this.previewUrl) URL.revokeObjectURL(this.previewUrl); this.previewUrl = ''; };
  releasePosts = () => { this.postUrls.forEach(url => URL.revokeObjectURL(url)); this.postUrls = []; };
  focusTitle = () => { this.title.current?.focus({ preventScroll: true }); window.scrollTo(0, 0); };
  menu = () => {
    if (this.locked) return;
    this.request++;
    this.stopCamera();
    this.releasePreview();
    this.releasePosts();
    this.setState({ screen: 'menu', photo: null, preview: '', permission: false, busy: false, posts: [], loading: false, error: '', cameraReady: false }, this.focusTitle);
  };
  choose = source => {
    if (this.state.busy || this.locked) return;
    // Mobile browsers can invoke their native camera via capture; desktop browsers generally cannot.
    const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (source === 'camera' && !mobile) { this.startCamera(); return; }
    const input = source === 'camera' ? this.camera.current : this.library.current;
    // Reset so selecting the same photo again still fires change.
    input.value = '';
    input.click();
  };
  stopCamera = () => {
    if (this.cameraStream) this.cameraStream.getTracks().forEach(track => track.stop());
    this.cameraStream = null;
    if (this.video.current) this.video.current.srcObject = null;
  };
  startCamera = async () => {
    const request = ++this.request;
    this.stopCamera();
    this.setState({ screen: 'camera', cameraReady: false, busy: false, error: '' }, this.focusTitle);
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera access requires HTTPS or localhost.');
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      if (!this.alive || request !== this.request) { stream.getTracks().forEach(track => track.stop()); return; }
      this.cameraStream = stream;
      const video = this.video.current;
      if (!video) throw new Error('Camera preview is unavailable.');
      video.srcObject = stream;
      await video.play();
      if (this.alive && request === this.request) this.setState({ cameraReady: true });
    } catch (error) {
      if (!this.alive || request !== this.request) return;
      this.stopCamera();
      const message = error.name === 'NotAllowedError' ? 'Camera access was denied. Allow camera access in your browser and try again.' : error.name === 'NotFoundError' ? 'No camera was found on this device.' : error.name === 'NotReadableError' ? 'The camera is unavailable. Close other apps using it and try again.' : error.message || 'Unable to open the camera.';
      this.setState({ cameraReady: false, error: message });
    }
  };
  capturePhoto = async () => {
    const video = this.video.current;
    if (!this.state.cameraReady || this.state.busy || !video?.videoWidth || !video.videoHeight) return;
    const request = ++this.request;
    this.setState({ busy: true, error: '' });
    try {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Unable to capture photo.');
      context.drawImage(video, 0, 0);
      const file = await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Unable to capture photo.')), 'image/jpeg', .95));
      if (!this.alive || request !== this.request) return;
      this.stopCamera();
      this.setState({ cameraReady: false });
      await this.prepareSelected(file);
    } catch (error) {
      if (this.alive && request === this.request) this.setState({ busy: false, error: error.message || 'Unable to capture photo.' });
    }
  };
  selected = event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) this.prepareSelected(file);
  };
  prepareSelected = async file => {
    if (!file || this.locked) return;
    const request = ++this.request;
    this.setState({ busy: true, error: '', permission: false });
    try {
      const photo = await preparePhoto(file);
      if (!this.alive || request !== this.request) return;
      this.releasePreview();
      this.previewUrl = URL.createObjectURL(photo);
      this.setState({ screen: 'preview', photo, preview: this.previewUrl, busy: false }, this.focusTitle);
    } catch (error) {
      if (this.alive && request === this.request) this.setState({ busy: false, error: error.message || 'Unable to open this photo. Please try again.' });
    }
  };
  showPosts = async () => {
    if (this.locked || this.state.busy) return;
    const request = ++this.request;
    this.releasePosts();
    this.setState({ screen: 'posts', posts: [], loading: true, error: '' }, this.focusTitle);
    try {
      const records = await getPosts();
      if (!this.alive || request !== this.request) return;
      const posts = records.map(record => {
        const url = URL.createObjectURL(record.image);
        this.postUrls.push(url);
        return { id: record.id, url };
      });
      this.setState({ posts, loading: false });
    } catch {
      if (this.alive && request === this.request) this.setState({ loading: false, error: 'Your saved photos could not be opened on this device.' });
    }
  };
  submit = async () => {
    const { photo, permission, busy } = this.state;
    if (!photo || !permission || busy || this.locked) return;
    this.locked = true;
    this.setState({ busy: true, error: '' });
    try {
      await savePost(photo);
    } catch {
      this.locked = false;
      if (this.alive) this.setState({ busy: false, error: 'Your photo could not be saved. Check your browser storage and try again.' });
      return;
    }
    this.locked = false;
    if (!this.alive) return;
    this.releasePreview();
    this.setState({ screen: 'menu', photo: null, preview: '', permission: false, busy: false }, () => {
      if (this.alive) this.confirmation.current?.showModal();
    });
  };
  closeConfirmation = () => this.confirmation.current?.close();
  openPost = post => {
    if (this.locked) return;
    this.setState({ activePost: post, deleteError: '' }, () => {
      if (this.alive && !this.viewer.current?.open) this.viewer.current?.showModal();
    });
  };
  closePost = () => { if (!this.locked) this.viewer.current?.close(); };
  viewerClosed = () => {
    if (this.alive) this.setState({ activePost: null, deleteError: '' });
  };
  removePost = async () => {
    const { activePost } = this.state;
    if (!activePost || this.locked) return;
    this.locked = true;
    this.setState({ deleting: true, deleteError: '' });
    try {
      await deletePost(activePost.id);
    } catch {
      this.locked = false;
      if (this.alive) this.setState({ deleting: false, deleteError: 'Unable to delete this photo. Please try again.' });
      return;
    }
    this.locked = false;
    if (!this.alive) return;
    this.viewer.current?.close();
    URL.revokeObjectURL(activePost.url);
    this.postUrls = this.postUrls.filter(url => url !== activePost.url);
    this.setState(state => ({ posts: state.posts.filter(post => post.id !== activePost.id), activePost: null, deleting: false, deleteError: '' }), this.focusTitle);
  };

  render() {
    const { screen, preview, permission, busy, posts, loading, error, activePost, cameraReady, deleting, deleteError } = this.state;
    return <>
      <header className="fixtures-header photos-header">
        {screen === 'menu' ? <a className="back-link" href="#/" aria-label="Back to Game Day Hub"><Icon name="chevron" /></a> :
          <button type="button" className="back-link photo-back" onClick={this.menu} disabled={this.locked} aria-label="Back to Share Photos"><Icon name="chevron" /></button>}
        <h1 tabIndex={-1} id="photos-title" ref={this.title}>{screen === 'posts' ? 'MY POSTS' : 'SHARE PHOTOS'}</h1>
        <img className="page-header-crest" src="/assets/storm.webp" alt="Manchester Storm" />
      </header>
      <div className="hazard" aria-hidden="true" />
      <main className={`photos-main photos-${screen}${screen === 'posts' && !loading && !posts.length ? ' is-empty' : ''}`} aria-labelledby="photos-title" aria-busy={busy || loading}>
        <input type="file" accept="image/*" capture="environment" ref={this.camera} onChange={this.selected} hidden aria-label="Take photo" />
        <input type="file" accept="image/*" ref={this.library} onChange={this.selected} hidden aria-label="Upload image" />
        {screen === 'menu' && <>
          <div className="fixture photo-intro photo-feature shine-host">
            <Icon name="camera" className="photo-hero-icon" />
            <h2>GET ON THE <span>BIG SCREEN</span></h2>
            <BorderShine />
          </div>
          <div className="menu" aria-label="Photo options">
            <PhotoMenuButton icon="camera" label="TAKE PHOTO" onClick={() => this.choose('camera')} disabled={busy} />
            <PhotoMenuButton icon="photo-image" label="UPLOAD IMAGE" onClick={() => this.choose('library')} disabled={busy} />
            <PhotoMenuButton icon="photo-posts" label="MY POSTS" onClick={this.showPosts} disabled={busy} />
          </div>
          {busy && <p className="photo-message" role="status">Preparing photo…</p>}
        </>}
        {screen === 'camera' && <>
          <div className="photo-preview-frame photo-camera-frame shine-host"><video ref={this.video} autoPlay muted playsInline aria-label="Live camera preview" /><BorderShine /></div>
          {error ? <button type="button" className="photo-change" onClick={this.startCamera}>TRY AGAIN</button> :
            <button type="button" className="photo-primary" disabled={!cameraReady || busy} onClick={this.capturePhoto}>{busy ? 'PREPARING PHOTO…' : 'TAKE PHOTO'}</button>}
        </>}
        {screen === 'preview' && <>
          <div className="photo-preview-frame shine-host"><img src={preview} alt="Selected photo preview" /><BorderShine /></div>
          <button type="button" className="photo-change" onClick={this.menu} disabled={busy}>CHANGE PHOTO</button>
          <label className="photo-permission">
            <input type="checkbox" checked={permission} disabled={busy} onChange={event => this.setState({ permission: event.target.checked })} />
            <span>{PERMISSION_TEXT}</span>
          </label>
          <button type="button" className="photo-primary" disabled={!permission || busy} onClick={this.submit}>{busy ? 'SAVING PHOTO…' : 'SUBMIT PHOTO'}</button>
        </>}
        {screen === 'posts' && <>
          {loading ? <p className="photo-message" role="status">Loading photos…</p> : !error && (posts.length ?
            <ul className="photo-gallery">{posts.map((post, index) => <li key={post.id}><button type="button" className="photo-tile" onClick={() => this.openPost(post)} aria-label={`View submitted photo ${index + 1}`}><img src={post.url} alt="" /></button></li>)}</ul> :
            <div className="photo-intro photo-empty"><Icon name="photo-posts" className="photo-hero-icon" /><h2>NO POSTS YET</h2></div>)}
        </>}
        {screen !== 'camera' && error && <p className="photo-error" role="alert">{error}</p>}
      </main>
      <dialog className="photo-confirmation" ref={this.confirmation} aria-labelledby="photo-confirm-title" onClose={this.focusTitle}>
        <Icon name="photo-check" className="photo-confirm-icon" />
        <h2 id="photo-confirm-title">PHOTO SUBMITTED</h2>
        <button type="button" className="photo-primary" onClick={this.closeConfirmation}>CONTINUE</button>
      </dialog>
      <dialog className="photo-viewer" ref={this.viewer} aria-label="Submitted photo" onClose={this.viewerClosed} onCancel={event => { if (this.locked) event.preventDefault(); }}>
        <button type="button" className="photo-view-close" aria-label="Close photo" onClick={this.closePost} disabled={deleting}>×</button>
        {activePost && <img src={activePost.url} alt="Your submitted photo, full view" />}
        <div className="photo-view-actions">
          <button type="button" className="photo-primary photo-delete" disabled={deleting} onClick={this.removePost}>{deleting ? 'DELETING…' : 'DELETE PHOTO'}</button>
          {deleteError && <p className="photo-error" role="alert">{deleteError}</p>}
        </div>
      </dialog>
    </>;
  }
}
