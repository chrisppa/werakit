import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Modal } from "@/components/ui/modal";

function renderModal(closeOnOutsideClick: boolean) {
  const onClose = vi.fn();
  render(
    <Modal
      open
      onClose={onClose}
      title="Edit name"
      closeOnOutsideClick={closeOnOutsideClick}
    >
      Content
    </Modal>,
  );
  const dialog = screen.getByRole("dialog", { name: "Edit name" });
  dialog.getBoundingClientRect = () => new DOMRect(100, 100, 200, 200);
  return { dialog, onClose };
}

const inside = { clientX: 150, clientY: 150 };
const outside = { clientX: 10, clientY: 10 };

test("the close button closes it", async () => {
  const { onClose } = renderModal(false);
  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(onClose).toHaveBeenCalledOnce();
});

test("a click outside closes it only when allowed", () => {
  const { dialog, onClose } = renderModal(true);
  fireEvent.pointerDown(dialog, outside);
  fireEvent.pointerUp(dialog, outside);
  expect(onClose).toHaveBeenCalledOnce();
});

test("a click outside keeps a form open", () => {
  const { dialog, onClose } = renderModal(false);
  fireEvent.pointerDown(dialog, outside);
  fireEvent.pointerUp(dialog, outside);
  expect(onClose).not.toHaveBeenCalled();
});

test("dragging from inside to outside doesn't close it", () => {
  const { dialog, onClose } = renderModal(true);
  fireEvent.pointerDown(dialog, inside);
  fireEvent.pointerUp(dialog, outside);
  expect(onClose).not.toHaveBeenCalled();
});
