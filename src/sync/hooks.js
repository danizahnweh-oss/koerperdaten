// Dünne Verbindung zwischen den Speicher-Modulen und dem Abgleich, ohne gegenseitige Imports.
export const syncHooks = {
  changed(){},              // etwas wurde lokal gespeichert
  deleted(kind, id){},      // ein Datensatz wurde bewusst gelöscht
};
