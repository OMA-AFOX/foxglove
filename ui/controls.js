// What every button does, for the menus. One list, so the valley and the dungeons can't disagree.
const LISTS = {
  keys: [['W A S D', 'Run. The arrow keys work too'], ['J', 'Sword, or click. Press three times for a combo, or hold for a spin'], ['K', 'Swish your tail, or right click. It picks up whatever you dip it in'], ['Space', 'Roll. Nothing can hit you while you’re rolling'], ['L', 'Sling, or middle click. Hold to aim, let go to fire', 'sling'], ['E', 'Talk, read, open and post'], ['Q', 'Drink cider', 'cider'], ['I', 'Satchel, with a note on what’s next'], ['M', 'Map'], ['Esc', 'Menu, or close what’s open']],
  pad: [['Left stick', 'Run'], ['X', 'Sword. Press three times for a combo, or hold for a spin'], ['Y', 'Swish your tail. It picks up whatever you dip it in'], ['A', 'Roll. When there’s something to talk to, read or open, it does that'], ['R2', 'Sling. Hold to aim, let go to fire', 'sling'], ['Select', 'Map'], ['Start', 'Menu, or close what’s open']],
  touch: [['Left side', 'Drag anywhere to run'], ['Sword', 'Tap three times for a combo, or hold for a spin'], ['Tail', 'Swish your tail. It picks up whatever you dip it in'], ['Roll', 'Nothing can hit you while you’re rolling. The button changes when there’s something to talk to, read or open'], ['Sling', 'Hold to aim, let go to fire', 'sling'], ['Top right', 'Satchel, map and menu']],
};
/** using is 'keys', 'pad' or 'touch'. has says whether he owns the things that some buttons are for */
export function controls(using, has = () => true) {
  const d = document.createElement('dl'); d.className = 'how'; for (const [k, text, needs] of LISTS[using] ?? LISTS.keys) { if (needs && !has(needs)) continue; const a = document.createElement('dt'), b = document.createElement('dd'), c = document.createElement('kbd'); c.textContent = k; a.append(c); b.textContent = text; d.append(a, b); } return d;
}
