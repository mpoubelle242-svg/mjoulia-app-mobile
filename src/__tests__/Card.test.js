import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import Card from '../components/Card';
import { Text } from 'react-native';

describe('Card component', () => {
  it('renders with title and subtitle', async () => {
    const { getByText } = await render(
      <Card title="Welcome" subtitle="To the app" />
    );
    expect(getByText('Welcome')).toBeTruthy();
    expect(getByText('To the app')).toBeTruthy();
  });

  it('renders children content', async () => {
    const { getByText } = await render(
      <Card title="Card with content">
        <Text>Child content</Text>
      </Card>
    );
    expect(getByText('Card with content')).toBeTruthy();
    expect(getByText('Child content')).toBeTruthy();
  });

  it('calls onPress when card is pressed', async () => {
    const onPressMock = jest.fn();
    const { getByTestId } = await render(
      <Card title="Clickable" onPress={onPressMock} />
    );
    const card = getByTestId('card');
    fireEvent.press(card);
    expect(onPressMock).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when card is not pressable', async () => {
    const onPressMock = jest.fn();
    const { queryByTestId } = await render(
      <Card title="Not clickable" />
    );
    const card = queryByTestId('card');
    expect(card.props.onPress).toBeUndefined();
  });

  it('renders footer content', async () => {
    const { getByText } = await render(
      <Card title="Card with footer" footer={<Text>Footer text</Text>} />
    );
    expect(getByText('Card with footer')).toBeTruthy();
    expect(getByText('Footer text')).toBeTruthy();
  });

  it('applies custom styles', async () => {
    const customStyle = { backgroundColor: 'red' };
    const { getByTestId } = await render(
      <Card title="Styled" style={customStyle} />
    );
    const card = getByTestId('card');
    expect(card.props.style).toContainEqual(expect.objectContaining(customStyle));
  });
});