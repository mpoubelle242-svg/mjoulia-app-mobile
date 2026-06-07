import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import Button from '../components/Button';

describe('Button component', () => {
  it('renders with title', async () => {
    const { getByText } = await render(<Button title="Test Button" />);
    expect(getByText('Test Button')).toBeTruthy();
  });

  it('calls onPress when pressed', async () => {
    const onPressMock = jest.fn();
    const { getByText } = await render(
      <Button title="Press me" onPress={onPressMock} />
    );
    fireEvent.press(getByText('Press me'));
    expect(onPressMock).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', async () => {
    const onPressMock = jest.fn();
    const { getByText } = await render(
      <Button title="Press me" onPress={onPressMock} disabled={true} />
    );
    fireEvent.press(getByText('Press me'));
    expect(onPressMock).not.toHaveBeenCalled();
  });

  it('shows loading indicator when loading prop is true', async () => {
    const { queryByText } = await render(
      <Button title="Loading" loading={true} />
    );
    expect(queryByText('Loading')).toBeNull();
  });

  it('applies primary variant styles', async () => {
    const { getByText } = await render(<Button title="Primary" variant="primary" />);
    const button = getByText('Primary').parent.parent;
    // Access the style array and find the primary style object
    const styleArray = button.props.style;
    const primaryStyle = Array.isArray(styleArray) ? styleArray.find(s => s.backgroundColor === '#6C63FF') : styleArray;
    expect(primaryStyle).toBeTruthy();
    expect(primaryStyle.backgroundColor).toBe('#6C63FF');
  });

  it('applies small size styles', async () => {
    const { getByText } = await render(<Button title="Small" size="small" />);
    const text = getByText('Small');
    const styleArray = text.props.style;
    const smallStyle = Array.isArray(styleArray) ? styleArray.find(s => s.fontSize === 14) : styleArray;
    expect(smallStyle).toBeTruthy();
    expect(smallStyle.fontSize).toBe(14);
  });
});