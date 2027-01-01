"""Foxglove's music, played by the same instruments as Tailwind's soundtrack: soundtrack/make.py in the tailwind repo, which should sit beside this one.
Tunes are written the way soundtrack/score.py explains there.
   python3 sound/score.py             everything        python3 sound/score.py bunting     just one
Each tune is two files that play in step: music/<name>.mp3, and music/<name>-fight.mp3, which is only drums and comes in when there's trouble.
Both have half a second of overlap at each end, so they repeat without a gap. Lengths are written to music/tunes.js.
The main theme starts 1 5 #4 5 6 (G D C# D E). Listen for it in Buttercups, Highwind and Warm Honey."""
import json, os, re, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here + '/../../tailwind/soundtrack')
import numpy as np
import make as M
import games as G
from score import O
SR = M.SR; hz = M.hz
@M.cached
def fiddle(m, d, *_):
    n = int(SR * (d + 0.08)); t = np.arange(n) / SR; ph = np.cumsum(hz(m) * (1 + 0.006 * np.sin(6.2832 * 5.7 * t) * np.clip((t - 0.13) / 0.2, 0, 1)) * (1 - 0.02 * np.exp(-t * 45))) / SR; y = 2 * (ph % 1) - 1 + 0.5 * (2 * ((ph * 1.003) % 1) - 1)
    return (M.filt(M.filt(y, 260, 3400), 700, 2300, 1) * 0.9 + M.filt(y, 260, 1500) * 0.4 + M.filt(M.rng.normal(0, 1, n), 2000, 6000) * 0.05 * np.exp(-t * 18)) * M.env(n, 0.028, 0.08) * 0.8
M.VOICES['fiddle'] = fiddle; M.HELD.add('fiddle'); M.LOUD['fiddle'] = 0.24
FIGHT8 = dict(kick='x..x..x.', snare='..x...xo', tom='.....oxo', hat='xoxoxoxo'); FIGHT6 = dict(kick='x..x..', snare='...x.o', tom='.oo..x', hat='xoxoxo')
def walk(*b, stabs): return dict(bassline=dict(a=list(b)), stabs=dict(a=stabs), style='a')
TUNES = {
 # The main theme. Title, the Sundial, the green valley
 'foxglove': dict(bpm=112, steps=8, beat_steps=2, lead='whistle', comp='pluck', last='G', room=1.7, pad=0.05, strum=0.014, comp_vol=0.2, bass_vol=0.4, **walk((0, 0, 3), (4, 2, 3), (7, 'to', 1), stabs=[(0, 1), (2, 1), (3, 1), (5, 1), (6, 1)]),
  drums=dict(main=dict(shaker='o.xoo.xo', kick='x...o...')), tunes=dict(
   A=('G5*2 D6*2 C#6 D6 E6*2 | D6*2 B5*2 G5*3 r | C6*2 E6*2 D6 C6 B5*2 | A5*6 r*2 | G5*2 D6*2 C#6 D6 E6*2 | F#6*2 D6*2 B5*3 r | C6*2 B5 A5 F#5*2 A5*2 | G5*6 r*2', ['G', 'Em', 'C', 'D', 'G', 'Bm', 'Am D7', 'G']),
   B=('E6*3 D6 C6*2 G5*2 | D6*3 C6 B5*2 G5*2 | C6*3 B5 A5*2 E5*2 | F#5*2 A5*2 D6*4 | E6*3 D6 C6*2 E6*2 | D6*3 B5 G5*2 B5*2 | A5*2 B5 C6 E6*2 D6 C6 | D6*6 r*2', ['C', 'G', 'Am', 'D', 'C', 'G', 'Am', 'D7'])),
  loop=['A', O('A', lead='clarinet', octave=-1, answer='box'), O('B', lead='flute', answer='bells'), O('A', **{'with': 'flute'}), O('B', lead='pluck', quiet=True)]),
 # Village and harbour: an accordion waltz
 'bunting': dict(bpm=150, steps=6, beat_steps=2, lead='reed', comp='pluck', last='D', room=1.3, comp_vol=0.17, bass_vol=0.42, **walk((0, 0, 3), stabs=[(2, 1), (4, 1)]),
  drums=dict(main=dict(brush='..o.o.', kick='o.....')), tunes=dict(
   A=('F#5*2 A5*2 D6*2 | C#6*2 A5*4 | B5*2 G5*2 B5*2 | A5*6 | G5*2 B5*2 E6*2 | D6*2 B5*4 | C#6 D6 C#6 B5 A5*2 | F#5*4 r*2 | F#5*2 A5*2 D6*2 | F#6*2 D6*4 | E6*2 D6*2 B5*2 | G5*6 | A5*2 D6*2 F#6*2 | E6*2 C#6*2 A5*2 | D6*6 | r*6', ['D', 'A', 'G', 'D', 'Em', 'G', 'A7', 'D', 'D', 'Bm', 'Em', 'G', 'D', 'A7', 'D', 'D']),
   B=('B5*3 C#6 D6*2 | D6*2 A5*4 | B5*3 C#6 D6*2 | A5*6 | G5*3 A5 B5*2 | F#5*2 A5*4 | E5*2 G#5*2 B5*2 | A5*4 r*2 | B5*3 C#6 D6*2 | F#6*2 D6*4 | E6*2 D6*2 B5*2 | A#5*2 C#6*4 | D6*3 C#6 B5*2 | A5*2 F#5*2 D5*2 | E5*2 G5*2 C#6*2 | A5*4 r*2', ['G', 'D', 'G', 'D', 'Em', 'D', 'E7', 'A7', 'G', 'Bm', 'Em', 'F#7', 'G', 'D', 'A7', 'A7'])),
  loop=['A', O('B', lead='clarinet'), O('A', **{'with': 'pluck'}), O('B', lead='whistle', octave=-1, answer='box')]),
 # Meadows, farm and pasture
 'buttercups': dict(bpm=132, steps=8, beat_steps=2, lead='clarinet', comp='pizz', last='C', room=1.2, comp_vol=0.2, bass_vol=0.45, **walk((0, 0, 1), (4, 2, 1), (7, 'to', 1), stabs=[(2, 1), (6, 1)]),
  drums=dict(main=dict(brush='..x...x.', block='o..o..o.')), tunes=dict(
   A=('G5 r E5 G5 C6 r G5 r | A5 r F5 A5 C6*2 r*2 | B5 r G5 B5 D6 r B5 r | C6 B5 A5 G5 E5*2 r*2 | G5 r E5 G5 C6 r G5 r | A5 r C6 A5 F6*2 r*2 | E6 D6 C6 A5 G5*2 B5*2 | C6*2 r*2 G5 C6 r*2', ['C', 'F', 'G', 'C', 'C', 'F', 'Am G7', 'C']),
   B=('C5*2 G5*2 F#5 G5 A5*2 | G5*2 E5*2 C5*2 r*2 | D5*2 F5*2 A5*2 C6*2 | B5*4 G5*4 | C5*2 G5*2 F#5 G5 A5*2 | C6*2 A5*2 E5*2 r*2 | D5 F5 A5 C6 B5 A5 G5 F5 | E5*2 D5*2 C5*2 r*2', ['C', 'C', 'Dm', 'G', 'C', 'Am', 'Dm G7', 'C'])),
  loop=['A', O('A', lead='marimba', answer='pizz'), O('B', lead='whistle'), O('A', **{'with': 'pluck'}), O('B', lead='flute', octave=0, answer='bells')]),
 # Orchards and woods: a jig
 'windfall': dict(bpm=112, steps=6, beat_steps=3, lead='fiddle', comp='pluck', last='Em', room=1.3, comp_vol=0.17, bass_vol=0.42, **walk((0, 0, 2), (3, 2, 2), stabs=[(0, 1), (2, 1), (3, 1), (5, 1)]),
  drums=dict(main=dict(kick='x..o..', tamb='o.oo.o')), tunes=dict(
   A=('E5 G5 B5 E6 B5 G5 | D5 F#5 A5 D6 A5 F#5 | E5 G5 B5 C6 B5 A5 | B5*3 B5*2 r | E5 G5 B5 E6 B5 G5 | D5 F#5 A5 D6*2 E6 | D6 B5 G5 A5 F#5 D5 | E5*3 E5*2 r', ['Em', 'D', 'C', 'Em', 'Em', 'D', 'G D', 'Em']),
   B=('G5*2 B5 D6*2 B5 | A5*2 C6 E6*2 C6 | B5*2 D6 G6*2 F#6 | E6*3 D6*2 r | C6*2 E6 D6*2 B5 | A5*2 C6 B5*2 G5 | A5 B5 A5 G5 F#5 D5 | E5*3 E5*2 r', ['G', 'Am', 'G', 'Em', 'C G', 'Am Em', 'D', 'Em'])),
  loop=['A', O('A', lead='clarinet'), O('B', answer='pluck'), O('A', lead='whistle', octave=0), O('B', **{'with': 'clarinet'}), O('A', lead='pluck', quiet=True)]),
 # Beach and lagoon
 'seaglass': dict(bpm=84, steps=8, beat_steps=2, lead='steel', comp='marimba', last='A', low='bass', room=2.4, pad=0.04, comp_vol=0.12, bass_vol=0.34, **walk((0, 0, 3), (3, 2, 2), (6, 0, 2), stabs=[(1, 1), (3, 1), (5, 1), (7, 1)]),
  drums=dict(main=dict(shaker='o.o.o.o.')), tunes=dict(
   A=('r E5 A5 C#6*3 B5*2 | A5*4 F#5*4 | r D5 F#5 A5*3 B5*2 | E5*6 r*2 | r E5 A5 C#6*3 E6*2 | D6*3 C#6 B5*4 | A5*2 B5 C#6 B5*2 G#5*2 | A5*6 r*2', ['A', 'F#m7', 'D', 'A', 'A', 'Bm7', 'D E7', 'A']),
   B=('F#6*3 E6 D6*2 A5*2 | E6*6 r*2 | D6*3 C#6 B5*2 F#5*2 | C#6*6 r*2 | F#6*3 E6 D6*2 A5*2 | E6*3 C#6 A5*4 | B5*2 C#6*2 D6*2 B5*2 | G#5*4 E5*4', ['D', 'A', 'Bm', 'F#m', 'D', 'A', 'Bm7', 'E7'])),
  loop=['A', O('B', lead='flute', octave=-1), O('A', lead='vibes', answer='steel')]),
 # Under the lagoon: the main theme, slowly, from a long way down
 'deep': dict(bpm=68, steps=8, beat_steps=2, lead='vibes', comp='box', last='E', low='bass', room=4.2, pad=0.13, comp_vol=0.09, bass_vol=0.32, **walk((0, 0, 7), stabs=[(1, 1), (3, 1), (5, 1), (7, 1)]),
  drums=dict(main=dict(block='......o.', boom='o.......')), tunes=dict(
   A=('E5*2 B5*2 A#5 B5 C#6*2 | B5*6 r*2 | G#5*2 F#5*2 E5*2 C#5*2 | F#5*6 r*2 | E5*2 B5*2 A#5 B5 D#6*2 | C#6*4 G#5*4 | A5*2 G#5*2 F#5*2 B4*2 | E5*6 r*2', ['E', 'C#m', 'A', 'F#', 'E', 'C#m', 'A B', 'E']),
   B=('C#6*3 B5 G#5*4 | A5*3 G#5 E5*4 | F#5*2 A5*2 C#6*2 B5*2 | G#5*6 r*2 | C#6*3 D#6 E6*4 | D#6*2 B5*2 F#5*4 | A5*2 C#6*2 B5*2 A5*2 | B5*4 r*4', ['C#m', 'A', 'F#m', 'G#m', 'C#m', 'B', 'A', 'B'])),
  loop=['A', O('B', lead='flute', octave=-1, answer='bells'), O('A', lead='whistle', octave=-1, answer='vibes')]),
 # The Hourglass: everything wound up, and slightly late
 'ticking': dict(bpm=120, steps=8, beat_steps=2, lead='clarinet', comp='pizz', last='Bm', room=1.7, comp_vol=0.17, bass_vol=0.44, **walk((0, 0, 1), (4, 2, 1), (7, 'to', 1), stabs=[(2, 1), (6, 1)]),
  drums=dict(main=dict(block='x...o...', shaker='..o...o.')), tunes=dict(
   A=('B5 r F#5 B5 C#6 r D6 r | C#6 B5 A#5 B5 F#5*2 r*2 | G5 r B5 r E6 r D6 r | C#6*2 A#5*2 F#5*2 r*2 | B5 r F#5 B5 C#6 r D6 r | E6 D6 C#6 D6 B5*2 r*2 | G5 B5 E6 D6 C#6 A#5 F#5 A#5 | B5*2 r*2 F#5 B5 r*2', ['Bm', 'Bm', 'Em', 'F#7', 'Bm', 'G', 'Em F#7', 'Bm']),
   B=('D6*3 C#6 A5*2 F#5*2 | E6*3 D6 C#6*4 | G6*2 F#6*2 E6*2 B5*2 | F#6*6 r*2 | D6*3 C#6 A5*2 F#5*2 | B5*2 D6*2 G6*4 | F#6 E6 D6 C#6 E6 D6 C#6 B5 | A#5*4 C#6*2 F#6*2', ['D', 'A', 'Em', 'Bm', 'D', 'G', 'Em', 'F#7'])),
  loop=['A', O('A', lead='marimba', answer='pizz'), O('B', lead='fiddle', octave=-1), O('A', **{'with': 'box'}), O('B', lead='whistle', octave=-1, answer='bells')]),
 # The Souldier, which is called Stand Easy: a cello, taking its time
 'standeasy': dict(bpm=66, steps=8, beat_steps=2, lead='strings', comp='vibes', last='Cm', room=3.8, pad=0.14, comp_vol=0.07, bass_vol=0.4, **walk((0, 0, 7), stabs=[(4, 2)]),
  drums=dict(main=dict(boom='o.....o.')), tunes=dict(
   A=('C4*4 G4*3 Ab4 | G4*6 r*2 | F4*3 Eb4 D4*4 | G4*6 r*2 | C4*4 G4*3 Ab4 | Bb4*3 Ab4 G4*4 | F4*2 Eb4*2 D4*4 | C4*6 r*2', ['Cm', 'Cm', 'G7', 'G7', 'Cm', 'Eb', 'G7', 'Cm']),
   B=('Eb5*4 D5*2 C5*2 | Bb4*3 C5 G4*4 | Ab4*4 C5*3 Bb4 | G4*6 r*2 | F5*4 Eb5*2 D5*2 | C5*3 D5 Eb5*4 | D5*4 B4*4 | C5*6 r*2', ['Cm', 'Eb', 'Fm', 'Cm', 'Bb', 'Ab', 'G7', 'Cm'])),
  loop=[O('A', octave=-1), O('B', octave=-1, answer='bells'), O('A', lead='whistle'), O('B', lead='strings', vol=1.2)]),
 # The castle: very grand, and slightly out of breath
 'castle': dict(bpm=96, steps=8, beat_steps=2, lead='strings', comp='pizz', last='Dm', room=2.6, comp_vol=0.15, bass_vol=0.5, pad=0.08, **walk((0, 0, 2), (4, 2, 2), (7, 'to', 1), stabs=[(2, 1), (6, 1)]),
  drums=dict(main=dict(boom='o...o...', snap='..o...oo')), tunes=dict(
   A=('D5*3 E5 F5*2 A5*2 | G5*3 F5 E5*2 C5*2 | D5*3 E5 F5*2 D5*2 | E5*6 r*2 | D5*3 E5 F5*2 A5*2 | Bb5*3 A5 G5*2 D5*2 | E5*2 G5*2 C#5*2 E5*2 | D5*4 r*4', ['Dm', 'C', 'Bb', 'A7', 'Dm', 'Gm', 'A7', 'Dm']),
   B=('F5*3 G5 A5*2 C6*2 | Bb5*3 A5 G5*4 | E5*3 F5 G5*2 Bb5*2 | A5*6 r*2 | F5*3 G5 A5*2 D6*2 | C6*2 Bb5*2 A5*2 G5*2 | F5*2 E5*2 D5*2 C#5*2 | E5*4 A4*2 C#5*2', ['F', 'Gm', 'C', 'F', 'Dm', 'Gm', 'A7', 'A7'])),
  loop=['A', O('A', lead='clarinet', answer='pizz'), O('B', lead='strings', answer='bells'), O('A', lead='fiddle', answer='pizz'), O('B', lead='clarinet')]),
 # The Windworks: everything turning, and somebody practising scales
 'clockwork': dict(bpm=132, steps=6, beat_steps=2, lead='clarinet', comp='pizz', last='D', room=1.8, comp_vol=0.16, bass_vol=0.42, **walk((0, 0, 1), (4, 2, 1), stabs=[(2, 1), (4, 1)]),
  drums=dict(main=dict(block='x.o.o.', shaker='..o.o.')), tunes=dict(
   A=('D5 F#5 A5 D6 A5 F#5 | E5 G5 B5 E6*3 | C#6*2 A5*2 E5*2 | F#5*4 r*2 | D5 F#5 A5 D6 A5 F#5 | G5 B5 D6 G6*3 | F#6*2 E6*2 C#6*2 | D6*4 r*2', ['D', 'Em', 'A7', 'D', 'D', 'G', 'A7', 'D']),
   B=('B5*3 A5 G5*2 | F#5*4 r*2 | G5*3 F#5 E5*2 | A5*4 r*2 | Bb5*3 A5 G5*2 | F#5*2 A5*2 D6*2 | E6*3 D6 C#6*2 | A5*4 r*2', ['G', 'Bm', 'Em', 'A7', 'Gm', 'D', 'A7', 'A7'])),
  loop=['A', O('A', lead='marimba', answer='pizz'), O('B', lead='fiddle', octave=-1), O('A', lead='whistle', answer='bells'), O('B', lead='clarinet', octave=-1, answer='pizz')]),
 # The Kettle: a slow simmer, with somebody at the anvil
 'simmer': dict(bpm=104, steps=8, beat_steps=2, lead='clarinet', comp='pizz', last='Gm', room=1.8, comp_vol=0.16, bass_vol=0.5, **walk((0, 0, 1), (3, 0, 1), (4, 2, 1), (7, 'to', 1), stabs=[(2, 1), (6, 1)]),
  drums=dict(main=dict(block='....x...', shaker='x.o.x.o.')), tunes=dict(
   A=('G4*3 Bb4 D5*2 C#5 D5 | Bb4*3 A4 G4*2 r*2 | C5*3 Eb5 G5*2 F5 Eb5 | D5*6 r*2 | G4*3 Bb4 D5*2 C#5 D5 | Eb5*2 D5 C5 Bb4*2 A4 G4 | C5 Bb4 A4 G4 F#4*2 A4*2 | G4*4 r*4', ['Gm', 'Gm', 'Cm', 'D7', 'Gm', 'Cm', 'D7', 'Gm']),
   B=('Bb4*2 D5*2 F5*3 Eb5 | D5*2 C5*2 Bb4*4 | Ab4*2 C5*2 Eb5*3 D5 | C5*6 r*2 | Bb4*2 D5*2 G5*3 F5 | Eb5*2 D5*2 C5*4 | A4*2 C5*2 Eb5 D5 C5 A4 | D5*4 F#5*2 A5*2', ['Bb', 'Gm', 'Ab', 'Cm', 'Gm', 'Cm', 'D7', 'D7'])),
  loop=['A', O('A', lead='marimba', answer='pizz'), O('B', lead='fiddle'), O('A', lead='fiddle', octave=1, answer='bells'), O('B', lead='clarinet', answer='pizz')]),
 # The mountain
 'highwind': dict(bpm=76, steps=8, beat_steps=2, lead='whistle', comp='vibes', last='Dm', low='bass', room=3.6, pad=0.12, comp_vol=0.08, bass_vol=0.34, **walk((0, 0, 7), stabs=[(2, 2), (6, 2)]),
  drums=dict(main=dict(boom='o.....o.')), tunes=dict(
   A=('D5*2 A5*2 G#5 A5 B5*2 | A5*6 r*2 | C6*3 B5 A5*2 G5*2 | A5*6 r*2 | D5*2 A5*2 C6*2 D6*2 | E6*4 C6*4 | D6*3 C6 A5*2 G5*2 | A5*6 r*2', ['Dm', 'Dm', 'C', 'Dm', 'Dm', 'C', 'G', 'Dm']),
   B=('F6*4 E6*2 D6*2 | C6*6 r*2 | E6*4 D6*2 C6*2 | A5*6 r*2 | Bb5*4 A5*2 G5*2 | A5*3 C6*3 F6*2 | E6*4 C#6*4 | D6*6 r*2', ['Bb', 'F', 'C', 'Dm', 'Gm', 'F', 'A7', 'Dm'])),
  loop=['A', O('B', lead='strings', octave=-1, vol=1.5, answer='bells')]),
 # Bedtime for Badgers: night, creeping about
 'badgers': dict(bpm=92, steps=8, beat_steps=2, lead='marimba', comp='pizz', last='Cm', room=1.8, swing=0.24, swing_steps=1, comp_vol=0.17, bass_vol=0.46, **walk((0, 0, 1), (4, 2, 1), (7, 'to', 1), stabs=[(2, 1), (6, 1)]),
  drums=dict(main=dict(snap='..o...o.', block='.....o..')), tunes=dict(
   A=('C5 r Eb5 r F#5 G5 r*2 | Ab5 r G5 r Eb5*2 r*2 | D5 r F5 r B5 C6 r*2 | B5 r G5 r r*4 | C5 r Eb5 r F#5 G5 r*2 | Bb5 r Ab5 r F5*2 r*2 | Eb5 D5 r D5 C5 B4 r*2 | C5*2 r*6', ['Cm', 'Ab', 'G7', 'G7', 'Cm', 'Fm', 'G7', 'Cm']),
   B=('Eb5*3 D5 C5*2 G4*2 | Ab4*4 C5*2 r*2 | F5*3 Eb5 D5*2 Ab4*2 | G4*4 r*4 | Eb5*3 D5 C5*2 Eb5*2 | F#5*4 A5*2 r*2 | Ab5*2 F5*2 D5*2 B4*2 | C5*4 r*4', ['Cm', 'Ab', 'Fm', 'G7', 'Cm', 'D7', 'Bdim', 'Cm'])),
  loop=['A', O('B', lead='clarinet', octave=0), O('A', lead='pizz', answer='box'), O('B', lead='box', octave=0)]),
 # Glowcap Hollow
 'stink': dict(bpm=88, steps=8, beat_steps=2, lead='clarinet', comp='marimba', last='Gm', room=2.4, swing=0.2, swing_steps=1, comp_vol=0.15, bass_vol=0.46, **walk((0, 0, 2), (3, 2, 1), (4, 0, 2), (7, 'to', 1), stabs=[(2, 1), (5, 1)]),
  drums=dict(main=dict(drip='o....o..', block='..o.....')), tunes=dict(
   A=('G4*2 Bb4 D5 C#5*2 D5 r | Eb5*2 D5*2 Bb4*2 r*2 | C5*2 Eb5 G5 F#5*2 G5 r | A5*2 F#5*2 D5*2 r*2 | G5*2 D5*2 C#5 D5 Eb5*2 | D5*4 r*4 | C5 Eb5 r A4 C5 r F#4*2 | G4*4 r*4', ['Gm', 'Eb', 'Cm', 'D7', 'Gm Eb', 'Gm', 'D7', 'Gm']),
   B=('Bb5*4 A5*2 G5*2 | F#5*6 r*2 | G5*4 F5*2 Eb5*2 | D5*6 r*2 | Eb5*4 G5*2 C6*2 | Bb5*4 A5*2 G5*2 | F#5*2 A5*2 C6*2 Eb6*2 | D6*6 r*2', ['Gm', 'D7', 'Eb', 'Gm', 'Cm', 'Gm', 'F#dim', 'D7'])),
  loop=['A', O('B', lead='theremin', octave=-1), O('A', lead='marimba', octave=0, answer='pizz')]),
 # The desert
 'dunes': dict(bpm=104, steps=8, beat_steps=2, lead='surf', comp='pluck', last='E', room=2, pad=0.03, comp_vol=0.16, bass_vol=0.42, **walk((0, 0, 3), (3, 0, 2), (6, 2, 2), stabs=[(2, 1), (3, 1), (6, 1)]),
  drums=dict(main=dict(conga='x..o..xo', shaker='oxoxoxox')), tunes=dict(
   A=('E5*2 F5 G#5 A5*2 G#5 F5 | E5*6 r*2 | A5*2 B5 C6 B5*2 A5 G#5 | A5*4 E5*2 r*2 | D5*2 E5 F5 A5*2 G#5 F5 | E5*3 F5 D5*4 | C5*2 D5*2 F5 E5 D5*2 | E5*6 r*2', ['E Am', 'E', 'Am', 'Am', 'Dm', 'Dm', 'F', 'E']),
   B=('B5*3 C6 D6*2 C6 B5 | C6*4 A5*4 | A5*3 B5 C6*2 B5 A5 | B5*4 G#5*4 | D6*3 C6 B5*2 A5*2 | C6*2 B5*2 A5*2 F5*2 | G#5 A5 B5 A5 G#5 F5 D5*2 | E5*6 r*2', ['G', 'F', 'Am', 'E', 'Dm', 'F', 'E', 'E'])),
  loop=['A', O('B', lead='clarinet', octave=-1), O('A', lead='pluck', **{'with': 'clarinet'}), O('B', lead='whistle', octave=0)]),
 # The Kettle
 'kettle': dict(bpm=108, steps=8, beat_steps=2, lead='brass', comp='pizz', last='Cm', low='bass', room=2, pad=0.05, comp_vol=0.18, bass_vol=0.4, **walk((0, 0, 2), (3, 0, 1), (4, 0, 2), (7, 'to', 1), stabs=[(2, 1), (6, 1)]),
  drums=dict(main=dict(boom='x...o...', bell='..o...o.')), tunes=dict(
   A=('C5*3 C5 Eb5*2 D5*2 | C5*3 G4 r*4 | F5*3 F5 Ab5*2 G5*2 | F#5*2 G5*4 r*2 | C6*3 Bb5 Ab5*2 Eb5*2 | F5*3 Eb5 D5*4 | Eb5*2 F#5*2 F5*2 B5*2 | C6*4 r*4', ['Cm', 'Cm', 'Fm', 'Cm', 'Ab', 'G7', 'Adim G7', 'Cm']),
   B=('G5*4 F5*2 Bb5*2 | C6*6 r*2 | Bb5*4 Ab5*2 F5*2 | G5*6 r*2 | F5*4 G5*2 Ab5*2 | Bb5*4 G5*4 | Ab5*2 F5*2 D5*2 F5*2 | B5*4 G5*4', ['Eb', 'Ab', 'Bb', 'Eb', 'Fm', 'Eb', 'Bdim', 'G7'])),
  loop=['A', O('B', lead='strings', octave=0, vol=1.4), O('A', lead='clarinet', octave=-1, answer='bells'), O('B', lead='brass', octave=-1)]),
 # Warm Honey: the Great Hive
 'honey': dict(bpm=112, steps=6, beat_steps=2, lead='organ', comp='pizz', last='Am', low='bass', room=2.2, pad=0.035, comp_vol=0.17, bass_vol=0.4, arp=('marimba', 1, 0.07, 0), **walk((0, 0, 4), (4, 2, 2), stabs=[(2, 1), (4, 1)]),
  drums=dict(main=dict(shaker='oo.oo.')), tunes=dict(
   A=('E5*3 F5 E5 D#5 | E5*2 C5*2 A4*2 | D5*3 E5 D5 C#5 | D5*2 B4*2 G#4*2 | E5*3 F5 E5 D#5 | E5*2 A5*2 C6*2 | B5*2 G#5*2 E5*2 | A5*4 r*2', ['Am', 'Am', 'Dm', 'E7', 'Am', 'Am', 'E7', 'Am']),
   B=('C6*4 B5*2 | A5*2 E5*4 | D6*4 C6*2 | B5*2 G5*4 | F5*2 A5*2 D6*2 | C6*2 B5*2 A5*2 | G#5*2 B5*2 D6*2 | E6*4 r*2', ['F', 'Am', 'D7', 'G', 'Dm', 'Am', 'E7', 'E7']),
   C=('A5*2 E6*2 D#6 E6 | F6*2 E6*4 | D6*2 A5*2 G#5 A5 | B5*6 | C6*2 E6*2 A5*2 | D6*2 F5*2 A5*2 | G#5*2 B5*2 E5*2 | A5*4 r*2', ['Am', 'Dm Am', 'Dm', 'E7', 'Am', 'Dm', 'E7', 'Am'])),
  loop=['A', O('A', lead='clarinet', **{'with': 'organ'}), O('B', lead='reed'), O('C', lead='box', octave=0), O('A', lead='pizz', octave=0), O('B', lead='organ', answer='bells')]),
 # Champions, and the Wasp Baroness
 'champion': dict(bpm=168, steps=8, beat_steps=2, lead='trumpet', comp='brass', last='Dm', low='bass', room=1.3, pad=0.05, comp_vol=0.1, bass_vol=0.42, crash=True, **walk((0, 0, 1), (1, 0, 1), (2, '12', 1), (3, 0, 1), (4, 0, 1), (5, 0, 1), (6, '12', 1), (7, 2, 1), stabs=[(0, 1), (3, 1), (6, 1)]),
  drums=dict(main=dict(kick='x..x..x.', snare='..x...x.', hat='xoxoxoxo')), tunes=dict(
   A=('D5 D5 r D5 F5 r A5*2 | G#5*2 A5*4 r*2 | C6 C6 r Bb5 G5 r E5*2 | A5*6 r*2 | D5 D5 r D5 F5 r A5*2 | D6*2 C#6*4 r*2 | Bb5 A5 G5 F5 E5*2 C#5*2 | D5*6 r*2', ['Dm', 'Dm', 'C', 'Dm', 'Dm', 'A7', 'Gm A7', 'Dm']),
   B=('F6*3 E6 D6*2 A5*2 | Bb5*3 C6 D6*4 | E6*3 D6 C6*2 G5*2 | A5*3 Bb5 C6*4 | D6*3 C6 Bb5*2 F5*2 | G5*3 A5 Bb5*4 | A5 C#6 E6 C#6 A5 C#6 E6 G6 | E6*2 G6*2 C#6*2 A5*2', ['Dm', 'Bb', 'C', 'F', 'Bb', 'Gm', 'A7', 'A7'])),
  loop=['A', O('A', lead='fiddle', **{'with': 'trumpet', 'with_octave': 0}), O('B', lead='strings', vol=1.5, answer='trumpet'), O('A', lead='organ', octave=0), O('B', lead='trumpet', octave=-1, **{'with': 'fiddle'})]),
}
B = dict(comp='brass', low='bass', room=2.4, pad=0.14, comp_vol=0.12, bass_vol=0.5, strum=0.01, crash=False, **walk((0, 0, 4), (4, 0, 4), stabs=[(0, 2), (4, 2)]))
# Short pieces for things he's won. All but the first two are the main theme
JINGLES = {
 'item': dict(B, bpm=176, steps=8, beat_steps=2, lead='trumpet', last='G', drums=dict(main=dict(snare='o.o.x.xx')), tunes=dict(A=('D5 G5 B5 D6 C6 E6 F#6 D6', ['G D'])), form=[O('A', **{'with': 'bells'})]),
 'win': dict(B, bpm=152, steps=8, beat_steps=2, lead='trumpet', last='D', drums=dict(main=dict(boom='x...x...', snare='x.xxx.xx')), tunes=dict(A=('A5 A5 A5 D6*3 C#6 D6 | E6*2 D6 E6 F#6*2 E6*2', ['D', 'G A'])), form=[O('A', **{'with': 'fiddle'})]),
 'heart': dict(B, bpm=126, steps=8, beat_steps=2, lead='bells', comp='pluck', last='G', drums=dict(main=dict(boom='o.......')), tunes=dict(A=('G5*2 D6*2 C#6 D6 E6*2 | F#6*2 E6*2 D6*2 A5*2', ['G', 'D'])), form=[O('A', **{'with': 'strings'}, vol=1.5)]),
 'hour': dict(B, bpm=112, steps=8, beat_steps=2, lead='trumpet', last='G', drums=dict(main=dict(boom='x...o...', bell='....o...')), tunes=dict(A=('G5*2 D6*2 C#6 D6 E6*2 | F#6*2 D6*2 B5*3 r | C6*2 B5 A5 F#5*2 A5*2 | B5*2 C6 D6 E6*2 F#6*2', ['G', 'Bm', 'Am D7', 'G D'])), form=[O('A', **{'with': 'strings'})]),
}
def check(n, T):  # a long note a semitone above a note of its chord sounds wrong
    for k, (tune, chords) in T['tunes'].items():
        for b, q, m, ln in M.parse(tune, T['steps']):
            cs = chords[b].split(); c = cs[int(q * len(cs) / T['steps'])]; r, tones = M.chord(c); d = (m - r) % 12
            if ln * 60 / T['bpm'] / T['beat_steps'] > 0.4 and d not in [x % 12 for x in tones] and any((d - x) % 12 == 1 for x in tones): print('  clash?', n, k, 'bar', b + 1, 'step', q, c)
def write(lengths):
    open(here + '/music/tunes.js', 'w').write('// How long each tune is, in seconds. Written by ../score.py\nexport const LENGTHS = ' + json.dumps(lengths, indent=1) + ';\n')
if __name__ == '__main__':
    names = sys.argv[1:] or [*TUNES, *JINGLES]; path = here + '/music/tunes.js'; lengths = json.loads(re.search(r'\{.*\}', open(path).read(), re.S)[0]) if os.path.exists(path) else {}
    for n in names:
        if n in JINGLES: mix, long = M.perform(JINGLES[n], False); check(n, JINGLES[n]); M.save(f'{here}/music/jingle-{n}.mp3', mix, '112k'); print(n, round(long, 1), 'then rings', len(mix) / SR, 'peak', round(float(np.abs(mix).max()), 2)); continue
        T = {'crash': False, **TUNES[n]}; check(n, T); mix, long = M.perform(T, True); M.save(f'{here}/music/{n}.mp3', mix, '96k'); lengths[n] = round(long, 4)
        if n != 'champion':
            fight = FIGHT8 if T['steps'] == 8 else FIGHT6; D = {**T, 'comp_vol': 0, 'bass_vol': 0, 'pad': None, 'arp': None, 'crash': False, 'fill': None, 'room': 1, 'drums': dict(main=fight), 'loop': [(x if isinstance(x, str) else x[0], {'lead': None}) for x in T['loop']]}
            d, l2 = M.perform(D, True); assert l2 == long; M.save(f'{here}/music/{n}-fight.mp3', d, '64k')
        print(n, 'length', round(long, 1), 'peak', round(float(np.abs(mix).max()), 2), 'loud', round(float(np.sqrt((mix ** 2).mean())), 3), flush=True); write(lengths)
