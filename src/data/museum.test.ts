import { describe, expect, it } from 'vitest';
import { CURIOSITIES, MILESTONES, PROLOGUE_LINES, ROOMS, TOUR_STOPS } from './museum';

describe('contenu du musée', () => {
  it('la frise couvre 2006 à 2046 dans l’ordre', () => {
    expect(MILESTONES.length).toBeGreaterThanOrEqual(12);
    expect(MILESTONES[0].year).toBe(2006);
    expect(MILESTONES[MILESTONES.length - 1].year).toBe(2046);
    const years = MILESTONES.map((m) => m.year);
    expect([...years].sort((a, b) => a - b)).toEqual(years);
  });

  it('chaque jalon a un titre et un texte non vides', () => {
    for (const m of MILESTONES) {
      expect(m.title.trim().length).toBeGreaterThan(0);
      expect(m.text.trim().length).toBeGreaterThan(0);
      expect(m.tag.trim().length).toBeGreaterThan(0);
    }
  });

  it('les six salles ont toutes des pièces exposées', () => {
    expect(ROOMS).toHaveLength(6);
    for (const room of ROOMS) {
      expect(room.exhibits.length).toBeGreaterThanOrEqual(3);
      expect(room.quote.trim().length).toBeGreaterThan(0);
    }
  });

  it('la visite guidée vise des ancres qui existent dans la page', () => {
    const anchors = ['#hall', '#prologue', '#frise', '#salles', '#collections', '#epilogue'];
    for (const stop of TOUR_STOPS) {
      expect(anchors).toContain(stop.target);
      expect(stop.dwellMs).toBeGreaterThan(1000);
    }
  });

  it('les collections insolites et le prologue sont fournis', () => {
    expect(CURIOSITIES.length).toBeGreaterThanOrEqual(6);
    expect(PROLOGUE_LINES.length).toBeGreaterThanOrEqual(4);
  });
});
