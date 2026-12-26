import { cleanup, render } from '@testing-library/react';
import { screen, fireEvent } from '@testing-library/dom';
import { afterEach, expect, it, vi } from 'vitest';
import { Button } from '@/components/ui/Action';
afterEach(cleanup);
it('блокирует действие во время отправки и восстанавливает после', () => {
  const onClick = vi.fn();
  const view = render(
    <Button loading onClick={onClick}>
      Расчёт
    </Button>,
  );
  const button = screen.getByRole('button', { name: 'Расчёт' });
  expect(button.getAttribute('aria-busy')).toBe('true');
  fireEvent.click(button);
  expect(onClick).not.toHaveBeenCalled();
  view.rerender(<Button onClick={onClick}>Расчёт</Button>);
  fireEvent.click(button);
  expect(onClick).toHaveBeenCalledOnce();
});
