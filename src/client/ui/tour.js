import { icon } from './icons.js';

const KEY = 'ridgeline:tour-complete';
const STEPS = [
  ['truck', 'Welcome to your expedition', 'Explore at your own pace, solo or with up to three friends. This tour is always available from Menu > Expedition tour.'],
  ['driver', 'Drive and look around', 'Use WASD or arrow keys to drive and Space to handbrake. On a phone, use the steering pad and GAS / BRAKE pedals. Drag the view to look around; C changes the camera.'],
  ['camp', 'Explore the wilderness', 'Follow meteorite light beams. Five meteorites power the portal to the next region. Viewpoints reveal the map; supply crates upgrade the entire team. Open the minimap or press M.'],
  ['winch', 'Help each other over the hill', 'Q toggles the winch to a tree, rock or teammate. E places or picks up a plank. R recovers a stuck truck. The on-screen buttons provide the same tools.'],
  ['garage', 'Make the truck your own', 'Visit a cabin and press G or Garage to change paint and accessories. Rest until morning affects the whole team. Share an invite from the expedition menu.'],
  ['camera', 'Record your discoveries', 'Press P or Photo, frame wildlife and take a shot with Enter. Open Journal with J for discoveries, shared upgrades, wildlife and saved photos. You are ready to explore.'],
];

export class Tour {
  constructor(ui) {
    this.ui = ui;
    this.dialog = document.getElementById('tour');
    this.back = document.getElementById('tour-back');
    this.next = document.getElementById('tour-next');
    this.skip = document.getElementById('tour-skip');
    this.back.onclick = () => { this.step--; this.render(); };
    this.next.onclick = () => {
      if (this.step === STEPS.length - 1) this.close();
      else { this.step++; this.render(); }
    };
    this.skip.onclick = () => this.close();
    this.dialog.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); this.close(); }
      if (e.key === 'Tab') {
        const buttons = [this.back, this.next, this.skip].filter((b) => !b.disabled);
        const first = buttons[0], last = buttons.at(-1);
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      e.stopPropagation();
    });
  }

  firstEntry() {
    if (this.checked) return;
    this.checked = true;
    try {
      if (localStorage.getItem(KEY) === '1') return;
    } catch (e) {
      console.warn('Could not read tour preference:', e);
      this.ui.toast('Tour preferences cannot be saved in this browser.');
    }
    this.open();
  }

  open() {
    this.previousFocus = document.activeElement;
    this.step = 0;
    this.ui.closePanel();
    this.ui.show('menu', false);
    this.ui.show('tour', true);
    for (const el of document.body.children) {
      if (el !== this.dialog && el.tagName !== 'SCRIPT') el.inert = true;
    }
    this.render();
  }

  render() {
    const [name, title, text] = STEPS[this.step];
    document.getElementById('tour-icon').innerHTML = icon(name);
    document.getElementById('tour-title').textContent = title;
    document.getElementById('tour-text').textContent = text;
    document.getElementById('tour-progress').textContent = `Step ${this.step + 1} of ${STEPS.length}`;
    this.back.disabled = this.step === 0;
    this.next.textContent = this.step === STEPS.length - 1 ? 'Start exploring' : 'Next';
    this.next.focus();
  }

  close() {
    try {
      localStorage.setItem(KEY, '1');
    } catch (e) {
      console.warn('Could not save tour preference:', e);
      this.ui.toast('Tour preferences cannot be saved in this browser.');
    }
    this.ui.show('tour', false);
    for (const el of document.body.children) el.inert = false;
    const target = this.previousFocus?.checkVisibility() ? this.previousFocus : document.querySelector('[data-action="menu"]');
    target?.focus();
  }
}
