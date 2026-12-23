/** `undefined`: ainda carregando. `null`: a conta não tem perfil gravado. */
export function estadoDoPerfil(perfil: { workshopName: string } | null | undefined) {
  if (perfil === undefined) return 'carregando';
  return perfil && perfil.workshopName.trim().length >= 2 ? 'pronto' : 'sem-nome';
}
