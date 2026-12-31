import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CurrentUserProvider } from "../features/users/CurrentUserProvider";
import { useCurrentUser } from "../features/users/CurrentUserContext";
import { UserSelector } from "../features/users/UserSelector";
import { USERS } from "../features/users/users";

type CurrentUserValue = ReturnType<typeof useCurrentUser>;

// Observa el objeto de contexto de cada render para poder comparar referencias
const captureCtx = vi.fn<(ctx: CurrentUserValue) => void>();

function Capture() {
  captureCtx(useCurrentUser());
  return null;
}

describe("CurrentUserProvider", () => {
  beforeEach(() => {
    localStorage.clear();
    captureCtx.mockClear();
  });

  it("conserva el mismo objeto de contexto si se repinta sin cambiar de usuario", () => {
    const { rerender } = render(
      <CurrentUserProvider>
        <Capture />
      </CurrentUserProvider>
    );
    const antes = captureCtx.mock.calls[0][0];
    rerender(
      <CurrentUserProvider>
        <Capture />
      </CurrentUserProvider>
    );
    expect(captureCtx.mock.calls.at(-1)?.[0]).toBe(antes);
  });

  it("al cambiar de usuario devuelve el nuevo y guarda su id en localStorage", () => {
    render(
      <CurrentUserProvider>
        <UserSelector />
        <Capture />
      </CurrentUserProvider>
    );
    const selector = screen.getByLabelText("Soy");
    expect(captureCtx.mock.calls[0][0].user).toBe(USERS[0]);
    fireEvent.change(selector, { target: { value: USERS[1].id } });
    expect(captureCtx.mock.calls.at(-1)?.[0].user).toBe(USERS[1]);
    expect(localStorage.getItem("userId")).toBe(USERS[1].id);
  });

  it("si el userId guardado no existe, el usuario actual es el primero de la lista", () => {
    localStorage.setItem("userId", "669999999999999999999999");
    render(
      <CurrentUserProvider>
        <Capture />
      </CurrentUserProvider>
    );
    expect(captureCtx.mock.calls.at(-1)?.[0].user).toBe(USERS[0]);
    expect(captureCtx.mock.calls.at(-1)?.[0].user.name).toBe("Ana García");
  });
});
