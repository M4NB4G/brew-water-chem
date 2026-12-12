// The source water boxes: a cleared box stays blank (not a measured 0), and a
// concentration can't be negative.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import WaterInTab from '../../src/components/tabs/WaterInTab.jsx';

const source = { Ca: 40, Mg: 10, Na: 12, SO4: 30, Cl: 20, Alkalinity: 120, pH: 7.2 };
// The row's input, found from its label text (the inputs carry no accessible name).
const box = (label) => screen.getByText(label).parentElement.parentElement.querySelector('input');

describe('Water In boxes', () => {
  it('a cleared box is kept blank, not 0', () => {
    const onChangeSource = vi.fn();
    render(<WaterInTab source={source} onChangeSource={onChangeSource} />);
    fireEvent.change(box('Calcium Ion'), { target: { value: '' } });
    expect(onChangeSource).toHaveBeenLastCalledWith({ ...source, Ca: '' });
  });

  it('a negative concentration is refused', () => {
    const onChangeSource = vi.fn();
    render(<WaterInTab source={source} onChangeSource={onChangeSource} />);
    fireEvent.change(box('Sodium Ion'), { target: { value: '-5' } });
    expect(onChangeSource).not.toHaveBeenCalledWith(expect.objectContaining({ Na: -5 }));
  });

  it('a number typed is kept', () => {
    const onChangeSource = vi.fn();
    render(<WaterInTab source={source} onChangeSource={onChangeSource} />);
    fireEvent.change(box('Sodium Ion'), { target: { value: '15.5' } });
    expect(onChangeSource).toHaveBeenLastCalledWith({ ...source, Na: 15.5 });
  });
});
