export async function carregarVersao(versao) {
  const mapa = {
    nvi: './public/data/nvi.json',
    acf: './public/data/acf.json',
    kja: './public/data/pt_kja.json',
  };

  const caminho = mapa[versao];
  if (!caminho) {
    throw new Error('Versão não suportada');
  }

  const resposta = await fetch(caminho);
  if (!resposta.ok) {
    throw new Error('Falha ao carregar o JSON');
  }

  return await resposta.json();
}
