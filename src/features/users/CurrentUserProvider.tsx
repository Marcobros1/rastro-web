import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { CurrentUserContext } from "./CurrentUserContext";
import { USERS } from "./users";

export function CurrentUserProvider({
  children,
}: {
  readonly children: ReactNode;
}) {
  // Al arrancar: el último usuario elegido o, si no hay, el primero.
  // La función de dentro solo se ejecuta la primera vez
  const [userId, setUserId] = useState(() => localStorage.getItem("userId") ?? USERS[0].id);

  // Guarda userId en localStorage cada vez que cambie
  useEffect(() => {
    localStorage.setItem("userId", userId);
  }, [userId]);

  // Busca en USERS el usuario con ese id (si no está, USERS[0])
  const user = USERS.find((u) => u.id === userId) ?? USERS[0];

  // Mantiene el mismo objeto de contexto mientras el usuario no cambie,
  // para que los componentes que lo lean no se repinten sin motivo
  const value = useMemo(
    () => ({ user, changeUser: setUserId }),
    [user, setUserId]
  );

  return (
    <CurrentUserContext.Provider value={value}>
      {children}
    </CurrentUserContext.Provider>
  );
}
