import { render, screen, fireEvent } from "@testing-library/react";
import '@testing-library/jest-dom';
import BuyEnergyButton from "../components/BuyEnergyButton";

test("renders buy button and handles click", () => {
  const mockBuy = jest.fn();

  render(<BuyEnergyButton onBuy={mockBuy} />);

  const button = screen.getByRole("button", { name: /buy energy/i });
  expect(button).toBeInTheDocument();

  fireEvent.click(button);
  expect(mockBuy).toHaveBeenCalledTimes(1);
});
