import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import Input from '../components/Input';

describe('Input component', () => {
  it('renders with label and placeholder', async () => {
    const { getByText, getByPlaceholderText } = await render(
      <Input label="Email" placeholder="Enter your email" />
    );
    expect(getByText('Email')).toBeTruthy();
    expect(getByPlaceholderText('Enter your email')).toBeTruthy();
  });

  it('calls onChangeText when text changes', async () => {
    const onChangeTextMock = jest.fn();
    const { getByTestId } = await render(
      <Input placeholder="Search" onChangeText={onChangeTextMock} />
    );
    const input = getByTestId('input');
    fireEvent.changeText(input, 'test');
    expect(onChangeTextMock).toHaveBeenCalledWith('test');
  });

  it('shows error message when error prop is provided', async () => {
    const { getByText } = await render(
      <Input label="Password" error="Password is required" />
    );
    expect(getByText('Password is required')).toBeTruthy();
  });

  it('shows helper text when helperText prop is provided', async () => {
    const { getByText } = await render(
      <Input label="Username" helperText="Must be at least 3 characters" />
    );
    expect(getByText('Must be at least 3 characters')).toBeTruthy();
  });

  it('applies disabled styles when disabled prop is true', async () => {
    const { getByTestId } = await render(
      <Input placeholder="Disabled" disabled={true} />
    );
    const input = getByTestId('input');
    expect(input.props.editable).toBe(false);
  });

  it('renders multiline input when multiline prop is true', async () => {
    const { getByTestId } = await render(
      <Input placeholder="Multiline" multiline={true} numberOfLines={3} />
    );
    const input = getByTestId('input');
    expect(input.props.multiline).toBe(true);
    expect(input.props.numberOfLines).toBe(3);
  });
});