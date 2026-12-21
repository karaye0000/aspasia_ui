import { icon } from './icons.js';
import { languages, translate } from './i18n.js';
import { makeReply, makeSummary, transcribe } from './demo.js';
import { downloadCard } from './postcard.js';

const storageKey = 'aspasia.frontend.v1';
const audiences = ['primary', 'middle', 'secondary', 'adults'];
const levels = ['brief', 'detailed', 'specialist'];
const topics = ['art', 'history', 'life', 'materials', 'religion', 'myths'];
const defaults = { audience: 'adults', depth: 0, child: false, companion: false, interests: [] };
const museum = 'Museo Archeologico Nazionale della Sibaritide';
const root = document.documentElement;
const chat = document.querySelector('#chat');
const preferences = document.querySelector('#preferences');
const popup = document.querySelector('#popup');
const popupBody = document.querySelector('#popup-body');

function readSettings() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? {};
  } catch {
    return {};
  }
}

const persisted = readSettings();
let language = Object.hasOwn(languages, persisted.language) ? persisted.language : 'it';
const saved = persisted.preferences;
let settings = audiences.includes(saved?.audience) && levels[saved?.depth]
  ? { ...defaults, ...saved, interests: Array.isArray(saved.interests) ? saved.interests.filter(topic => topics.includes(topic)) : [] }
  : null;

let draft;
let pending = false;
let recording = null;
let speech = null;
let card = null;
let feedbackTurn = null;
const turns = [];
const t = key => translate(language, key);

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ language, preferences: settings }));
  } catch {
    // The session still works when storage is disabled.
  }
}

function action(symbol, label, name, extra = '') {
  return `<button type="button" class="icon ${extra}" data-action="${name}" aria-label="${t(label)}" title="${t(label)}">${icon(symbol)}</button>`;
}

const wave = [5, 9, 13, 8, 17, 22, 12, 16, 24, 18, 11, 20, 15, 9, 13, 8, 5]
  .map((height, index) => `<i style="--bar:${height}px;--delay:${index * 45}ms"></i>`).join('');

chat.innerHTML = `
  <header>
    <h1 class="brand" id="wordmark">
      <img class="light-wordmark" src="assets/aspasia-wordmark-light.png" alt="AspasIA">
      <img class="dark-wordmark" src="assets/aspasia-wordmark-dark.png" alt="AspasIA">
    </h1>
    <div class="tools">
      <div class="language-wrap">
        <button type="button" class="icon language-action" data-action="language" aria-expanded="false" aria-controls="language-list">
          <span></span>${icon('chevron')}
        </button>
        <div class="language-list" id="language-list" role="group" hidden></div>
      </div>
      <span id="header-actions" style="display:contents"></span>
    </div>
  </header>
  <section class="body chat-body" aria-label="AspasIA">
    <div class="opening">
      <h2 class="greeting"></h2>
      <div class="text-placeholder"></div>
      <button class="primary" type="button" data-action="settings" id="onboarding"></button>
      <div class="prompts" id="initial-prompts"></div>
    </div>
    <div id="turns" role="log" aria-live="polite" aria-relevant="additions text" hidden></div>
  </section>
  <form class="composer" hidden>
    <div class="voice-mark" role="status" hidden><span class="voice-dot" aria-hidden="true"></span><span class="voice-wave" aria-hidden="true">${wave}</span></div>
    <textarea rows="1" dir="auto" enterkeyhint="send"></textarea>
    <button type="button" class="icon" data-action="mic" aria-pressed="false">${icon('mic')}</button>
    <button type="submit" class="icon send">${icon('send')}</button>
  </form>`;

const viewport = chat.querySelector('.chat-body');
const opening = chat.querySelector('.opening');
const turnsElement = chat.querySelector('#turns');
const form = chat.querySelector('.composer');
const input = form.querySelector('textarea');
const sendButton = form.querySelector('.send');
const mic = form.querySelector('[data-action=mic]');
const languageTrigger = chat.querySelector('.language-action');
const languageList = chat.querySelector('#language-list');

function label(element, key) {
  element.setAttribute('aria-label', t(key));
  element.title = t(key);
}

function refreshLanguage() {
  root.lang = language;
  root.dir = language === 'ar' ? 'rtl' : 'ltr';
  chat.querySelector('.greeting').textContent = t('greeting');
  chat.querySelector('.text-placeholder').textContent = '[ ' + t('presentation') + ' ]';
  chat.querySelector('#onboarding').textContent = t('onboarding');
  chat.querySelector('#header-actions').innerHTML =
    action('settings', 'settings', 'settings') + action('share', 'share', 'share');
  chat.querySelector('#initial-prompts').replaceChildren(...[1, 2].map(number =>
    chip('[ ' + t('suggested') + ' ' + number + ' ]', language)));
  languageTrigger.querySelector('span').textContent = language.toUpperCase();
  label(languageTrigger, 'language');
  label(languageList, 'language');
  label(input, 'question');
  input.placeholder = t('write');
  label(mic, 'mic');
  label(sendButton, 'send');
  label(form.querySelector('.voice-mark'), 'recording');
  label(popup.querySelector('[data-action=close-popup]'), 'close');
  turns.forEach(updateTurnLabels);
  sizeInput();
}

function setTheme() {
  for (const element of [chat, preferences, document.body]) {
    element.toggleAttribute('data-child', Boolean(settings?.child));
  }
  document.querySelector('meta[name=theme-color]').content = settings?.child ? '#ffffff' : '#1a1a1a';
}

function updateOnboarding() {
  form.hidden = !settings;
  chat.querySelector('#onboarding').hidden = Boolean(settings);
  chat.querySelector('#initial-prompts').hidden = !settings;
}

function renderPreferences() {
  const close = settings ? action('close', 'close', 'close-preferences') : '';
  const depthIcons = ['short', 'detailed', 'specialist'];
  preferences.innerHTML = `
    <header><h1 class="brand">${t('prefs')}</h1>${close}</header>
    <form class="preferences-form">
      <section class="body prefs prefs-scroll">
        <div class="field"><strong id="audience-label">${t('audience')}</strong>
          <div class="audience" role="radiogroup" aria-labelledby="audience-label">
            ${audiences.map(value => `<label><input type="radio" name="audience" value="${value}" ${draft.audience === value ? 'checked' : ''}><span class="chip">${t(value)}</span></label>`).join('')}
          </div>
        </div>
        <div class="field">${toggle('kids', 'child')}</div>
        <div class="field">${toggle('companion', 'companion')}<small id="companion-help">${t('companionHelp')}</small></div>
        <div class="field">
          <strong><label for="depth">${t('depth')}</label></strong>
          <div class="depth-slider">
            <input id="depth" name="depth" type="range" min="0" max="2" step="1" value="${draft.depth}">
            ${levels.map((level, index) => `<button type="button" class="depth-stop" data-action="depth" data-level="${index}"><span>${t(level)}</span>${icon(depthIcons[index])}</button>`).join('')}
          </div>
        </div>
        <div class="field"><strong id="interests-label">${t('interests')}</strong>
          <div class="chips" role="group" aria-labelledby="interests-label">
            ${topics.map(topic => `<button type="button" class="chip interest" data-action="interest" data-topic="${topic}" aria-pressed="${draft.interests.includes(topic)}">${t(topic)}</button>`).join('')}
          </div>
        </div>
      </section>
      <footer class="prefs-footer"><small>${t('change')}</small><button class="primary" type="submit">${t('apply')}</button></footer>
    </form>`;
  showDepth();
}

function toggle(key, name) {
  const description = name === 'companion' ? 'aria-describedby="companion-help"' : '';
  return `<label class="toggle">${t(key)}<input type="checkbox" role="switch" name="${name}" ${description} ${draft[name] ? 'checked' : ''}><span class="switch" aria-hidden="true"></span></label>`;
}

function showDepth() {
  preferences.querySelector('#depth').setAttribute('aria-valuetext', t(levels[draft.depth]));
  preferences.querySelectorAll('.depth-stop').forEach(button => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.level) === draft.depth));
  });
}

function openPreferences() {
  draft = { ...(settings ?? defaults), interests: [...(settings ?? defaults).interests] };
  renderPreferences();
  chat.hidden = true;
  preferences.hidden = false;
  const heading = preferences.querySelector('h1');
  heading.tabIndex = -1;
  heading.focus();
}

function closePreferences() {
  preferences.hidden = true;
  chat.hidden = false;
  sizeInput();
  chat.querySelector('[data-action=settings]').focus();
}

preferences.addEventListener('change', event => {
  const { name, value, checked } = event.target;
  if (name === 'audience') {
    draft.audience = value;
    draft.child = value === 'primary';
    preferences.querySelector('[name=child]').checked = draft.child;
  }
  if (name === 'child' || name === 'companion') draft[name] = checked;
});

preferences.addEventListener('input', event => {
  if (event.target.name !== 'depth') return;
  draft.depth = Number(event.target.value);
  showDepth();
});

preferences.addEventListener('submit', event => {
  event.preventDefault();
  settings = draft;
  persist();
  setTheme();
  updateOnboarding();
  closePreferences();
});

function chip(text, replyLanguage) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'chip';
  button.dataset.action = 'suggestion';
  button.dataset.language = replyLanguage;
  button.textContent = text;
  button.lang = replyLanguage;
  button.dir = 'auto';
  return button;
}

function sizeInput() {
  input.style.height = '0px';
  input.style.height = input.scrollHeight + 'px';
  sendButton.disabled = pending || !input.value.trim();
}

function isAtBottom() {
  return viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 48;
}

function scrollToBottom() {
  viewport.scrollTop = viewport.scrollHeight;
}

function updateTurnLabels(turn) {
  turn.element.querySelectorAll('[data-ui-label]').forEach(button => label(button, button.dataset.uiLabel));
  if (!turn.reply) turn.element.querySelector('.status').textContent = t('thinking');
  if (turn.notice) turn.element.querySelector('.status').textContent = t(turn.notice);
  if (speech?.turn === turn) updateSpeechButtons(turn, true);
}

function appendReply(turn) {
  const answer = document.createElement('div');
  answer.className = 'answer bubble';
  answer.lang = turn.reply.language;
  answer.dir = 'auto';
  for (const paragraph of turn.reply.paragraphs) {
    const p = document.createElement('p');
    p.textContent = paragraph;
    answer.append(p);
  }
  const actions = document.createElement('div');
  actions.className = 'response-actions';
  actions.innerHTML = action('copy', 'copy', 'copy') + action('listen', 'listen', 'listen') +
    action('close', 'stop', 'stop') + action('like', 'like', 'like') + action('dislike', 'dislike', 'dislike');
  for (const button of actions.querySelectorAll('button')) {
    button.dataset.uiLabel = button.dataset.action;
    if (['like', 'dislike', 'listen'].includes(button.dataset.action)) button.setAttribute('aria-pressed', 'false');
    if (button.dataset.action === 'stop') button.hidden = true;
  }
  const prompts = document.createElement('div');
  prompts.className = 'prompts';
  prompts.append(...turn.reply.suggestions.map(question => chip(question, turn.reply.language)));
  const status = turn.element.querySelector('.status');
  status.textContent = '';
  turn.element.append(answer, actions, prompts, status);
}

async function send(question, replyLanguage = language, clearDraft = false) {
  if (pending || recording || !settings || !question.trim()) return;
  pending = true;
  opening.hidden = true;
  turnsElement.hidden = false;
  turnsElement.querySelectorAll('.prompts').forEach(element => { element.hidden = true; });
  const element = document.createElement('article');
  element.className = 'turn';
  const bubble = document.createElement('p');
  bubble.className = 'question bubble';
  bubble.dir = 'auto';
  bubble.textContent = question;
  const status = document.createElement('p');
  status.className = 'status';
  status.textContent = t('thinking');
  element.append(bubble, status);
  const turn = { question, element };
  const turnIndex = turns.length;
  turns.push(turn);
  turnsElement.append(element);
  if (clearDraft) input.value = '';
  sizeInput();
  scrollToBottom();
  turn.reply = await makeReply({ question, language: replyLanguage, preferences: { ...settings }, turnIndex });
  const following = !chat.hidden && isAtBottom();
  appendReply(turn);
  pending = false;
  sizeInput();
  // Reveal the beginning of a new reply while preserving a reader's scroll position.
  if (following) {
    const answer = element.querySelector('.answer');
    const end = element.offsetTop + element.offsetHeight;
    const start = answer.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop;
    viewport.scrollTop = Math.min(end - viewport.clientHeight + 20, start - 14);
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  void send(input.value, language, true);
});

input.addEventListener('input', sizeInput);
input.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.keyCode !== 229 &&
      matchMedia('(pointer: fine)').matches) {
    event.preventDefault();
    form.requestSubmit();
  }
});
window.addEventListener('resize', sizeInput);

function startRecording(source) {
  if (recording !== null) return;
  if (source !== 'keyboard') {
    input.blur();
    window.getSelection()?.removeAllRanges();
  }
  recording = source;
  form.setAttribute('data-recording', source === 'keyboard' ? 'keyboard' : 'pointer');
  form.querySelector('.voice-mark').hidden = false;
  input.hidden = true;
  mic.setAttribute('aria-pressed', 'true');
}

async function endRecording(complete) {
  if (recording === null) return;
  const fromKeyboard = recording === 'keyboard';
  if (!fromKeyboard) window.getSelection()?.removeAllRanges();
  recording = null;
  form.removeAttribute('data-recording');
  form.querySelector('.voice-mark').hidden = true;
  input.hidden = false;
  mic.setAttribute('aria-pressed', 'false');
  if (complete) {
    input.value += (input.value ? ' ' : '') + await transcribe(language);
    if (fromKeyboard && !chat.hidden) input.focus({ preventScroll: true });
  }
  sizeInput();
}

mic.addEventListener('contextmenu', event => event.preventDefault());
document.addEventListener('selectionchange', () => {
  const selection = window.getSelection();
  if (recording !== null && recording !== 'keyboard' && selection?.rangeCount) selection.removeAllRanges();
});
for (const name of ['gesturestart', 'gesturechange']) {
  document.addEventListener(name, event => event.preventDefault(), { passive: false });
}

// Cancel the native iOS long-press action before WebKit selects nearby text.
mic.addEventListener('touchstart', event => {
  event.preventDefault();
  if (event.touches.length === 1) startRecording(event.changedTouches[0]);
}, { passive: false });
for (const name of ['touchend', 'touchcancel']) {
  mic.addEventListener(name, event => {
    const identifier = recording?.identifier;
    if (identifier === undefined || !Array.from(event.changedTouches).some(touch => touch.identifier === identifier)) return;
    if (event.cancelable) event.preventDefault();
    void endRecording(name === 'touchend');
  }, { passive: false });
}
mic.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch' || event.button !== 0 || !event.isPrimary) return;
  event.preventDefault();
  mic.setPointerCapture(event.pointerId);
  startRecording(event.pointerId);
});
mic.addEventListener('pointerup', event => {
  if (recording === event.pointerId) void endRecording(true);
});
for (const name of ['pointercancel', 'lostpointercapture']) {
  mic.addEventListener(name, () => { if (typeof recording === 'number') void endRecording(false); });
}
mic.addEventListener('keydown', event => {
  if (!['Enter', ' '].includes(event.key)) return;
  event.preventDefault();
  if (!event.repeat) startRecording('keyboard');
});
mic.addEventListener('keyup', event => {
  if (recording !== 'keyboard' || !['Enter', ' '].includes(event.key)) return;
  event.preventDefault();
  void endRecording(true);
});
mic.addEventListener('blur', () => { if (recording === 'keyboard') void endRecording(false); });
window.addEventListener('blur', () => void endRecording(false));

function showLanguage(open, focus = false) {
  languageTrigger.setAttribute('aria-expanded', String(open));
  languageList.hidden = !open;
  if (open) {
    languageList.innerHTML = Object.entries(languages).map(([code, name]) =>
      `<button type="button" lang="${code}" data-action="set-language" data-language="${code}" aria-pressed="${code === language}">${name}${code === language ? ' <span aria-hidden="true">✓</span>' : ''}</button>`
    ).join('');
    languageList.querySelector('[aria-pressed=true]').focus();
  } else if (focus) {
    languageTrigger.focus();
  }
}

function setNotice(turn, key) {
  turn.notice = key;
  turn.element.querySelector('.status').textContent = key ? t(key) : '';
}

function updateSpeechButtons(turn, active, paused = false) {
  const play = turn.element.querySelector('[data-action=listen]');
  play.setAttribute('aria-pressed', String(active && !paused));
  label(play, active ? paused ? 'resume' : 'pause' : 'listen');
  turn.element.querySelector('[data-action=stop]').hidden = !active;
}

function stopSpeech() {
  if (!speech) return;
  const { turn } = speech;
  speech = null;
  speechSynthesis.cancel();
  updateSpeechButtons(turn, false);
}

function listen(turn) {
  if (!('speechSynthesis' in window)) return setNotice(turn, 'audioError');
  if (speech?.turn === turn) {
    if (speechSynthesis.paused) speechSynthesis.resume();
    else speechSynthesis.pause();
    updateSpeechButtons(turn, true, speechSynthesis.paused);
    return;
  }
  stopSpeech();
  setNotice(turn, null);
  const item = new SpeechSynthesisUtterance(turn.reply.paragraphs.join(' '));
  item.lang = turn.reply.language;
  const finish = failed => {
    if (speech?.item !== item) return;
    speech = null;
    updateSpeechButtons(turn, false);
    if (failed) setNotice(turn, 'audioError');
  };
  item.onend = () => finish(false);
  item.onerror = () => finish(true);
  speech = { turn, item };
  updateSpeechButtons(turn, true);
  speechSynthesis.speak(item);
}

function openPopup(title, content) {
  popup.querySelector('#popup-title').textContent = t(title);
  popupBody.innerHTML = content;
  popup.showModal();
}

function share() {
  const completed = turns.filter(turn => turn.reply);
  if (!completed.length) return openPopup('postcard', `<p>${t('emptyCard')}</p>`);
  card = {
    alternate: Math.random() < .5,
    child: settings.child,
    title: t(settings.child ? 'kidsCard' : 'cardTitle'),
    summary: makeSummary(completed, language),
    credit: museum,
    direction: root.dir
  };
  openPopup('postcard', `<article class="postcard"><div><p class="postcard-kicker">AspasIA</p>
    <h3 class="postcard-title"></h3></div><p class="postcard-summary"></p>
    <footer class="postcard-credit">${museum}</footer></article>
    <button type="button" data-action="download">${t('download')}</button><p class="status" role="status"></p>`);
  const preview = popupBody.querySelector('.postcard');
  preview.dataset.template = card.alternate ? 'alternate' : 'base';
  preview.toggleAttribute('data-child', card.child);
  preview.querySelector('.postcard-title').textContent = card.title;
  preview.querySelector('.postcard-summary').textContent = card.summary;
}

function askFeedback(turn) {
  feedbackTurn = turn;
  const reasons = ['reason1', 'reason2', 'reason3'];
  openPopup('feedbackTitle', `<form class="feedback-form">
    ${reasons.map(key => `<label><input type="radio" name="reason" value="${key}"> ${t(key)}</label>`).join('')}
    <label class="feedback-note">${t('notes')}<textarea name="note" dir="auto" rows="3" placeholder="${t('comment')}"></textarea></label>
    <button type="submit">${t('sendFeedback')}</button>
  </form>`);
  const feedbackForm = popupBody.querySelector('form');
  if (turn.feedback?.reason) feedbackForm.elements.reason.value = turn.feedback.reason;
  feedbackForm.elements.note.value = turn.feedback?.note ?? '';
}

function vote(turn, selected) {
  turn.vote = selected;
  turn.element.querySelectorAll('[data-action=like],[data-action=dislike]').forEach(button =>
    button.setAttribute('aria-pressed', String(button.dataset.action === selected)));
  setNotice(turn, 'thanks');
}

popup.addEventListener('submit', event => {
  event.preventDefault();
  if (!feedbackTurn) return;
  const values = new FormData(event.target);
  feedbackTurn.feedback = { reason: values.get('reason'), note: values.get('note') };
  vote(feedbackTurn, 'dislike');
  popup.close();
});

popup.addEventListener('close', () => { feedbackTurn = null; });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !languageList.hidden) showLanguage(false, true);
  if (event.key === 'Escape' && !preferences.hidden && settings) closePreferences();
});

document.addEventListener('click', async event => {
  if (!languageList.hidden && !event.target.closest('.language-wrap')) showLanguage(false);
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action: name } = button.dataset;
  if (name === 'settings') return openPreferences();
  if (name === 'close-preferences') return closePreferences();
  if (name === 'close-popup') return popup.close();
  if (name === 'language') return showLanguage(languageList.hidden, true);
  if (name === 'set-language') {
    language = button.dataset.language;
    persist();
    refreshLanguage();
    return showLanguage(false, true);
  }
  if (name === 'depth') {
    draft.depth = Number(button.dataset.level);
    preferences.querySelector('#depth').value = draft.depth;
    return showDepth();
  }
  if (name === 'interest') {
    const topic = button.dataset.topic;
    const add = !draft.interests.includes(topic);
    draft.interests = add ? [...draft.interests, topic] : draft.interests.filter(value => value !== topic);
    button.setAttribute('aria-pressed', String(add));
    return;
  }
  if (name === 'suggestion') return send(button.textContent, button.dataset.language);
  if (name === 'share') return share();
  if (name === 'download') {
    button.disabled = true;
    try {
      await downloadCard(card);
    } catch {
      popupBody.querySelector('.status').textContent = t('downloadError');
    } finally {
      button.disabled = false;
    }
    return;
  }
  const turn = turns.find(item => item.element === button.closest('.turn'));
  if (!turn?.reply) return;
  if (name === 'copy') {
    try {
      await navigator.clipboard.writeText(turn.reply.paragraphs.join('\n\n'));
      setNotice(turn, 'copied');
    } catch {
      setNotice(turn, 'copyError');
    }
  }
  if (name === 'listen') listen(turn);
  if (name === 'stop') stopSpeech();
  if (name === 'like') vote(turn, 'like');
  if (name === 'dislike') askFeedback(turn);
});

setTheme();
updateOnboarding();
refreshLanguage();
