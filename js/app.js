// ==============================================
// Bíblia Sagrada — Script Principal
// eumelazadev/elafullstack
// ==============================================

const AppBiblia = {
    estado: {
        livroAtual: 'gn',
        capituloAtual: 1,
        traducaoAtual: 'acf',
        tema: 'claro',
        tamanhoFonte: 16,
        filtro: 'todos',
        favoritos: {},
        comentarios: {}
    },

    elementos: {},

    init() {
        this.carregarEstadoSalvo();
        this.mapearElementos();
        this.aplicarConfiguracoes();
        this.vincularEventos();
        this.renderizarCapitulo();
        this.atualizarInfoNavegacao();
    },

    mapearElementos() {
        const el = (id) => document.getElementById(id);
        this.elementos = {
            areaLeitura: el('areaLeitura'),
            seletorTraducao: el('seletorTraducao'),
            btnAlternarTema: el('btnAlternarTema'),
            btnFonteMenos: el('btnFonteMenos'),
            btnFonteMais: el('btnFonteMais'),
            tamanhoFonteAtual: el('tamanhoFonteAtual'),
            btnAnteriorTopo: el('btnAnteriorTopo'),
            btnProximoTopo: el('btnProximoTopo'),
            btnAnteriorRodape: el('btnAnteriorRodape'),
            btnProximoRodape: el('btnProximoRodape'),
            livroCapituloAtual: el('livroCapituloAtual'),
            livroCapituloRodape: el('livroCapituloRodape'),
            btnVerTodos: el('btnVerTodos'),
            btnVerFavoritos: el('btnVerFavoritos'),
            btnVerComentarios: el('btnVerComentarios'),
            modalComentario: el('modalComentario'),
            fecharModal: el('fecharModal'),
            versiculoModalNum: el('versiculoModalNum'),
            textoVersiculoModal: el('textoVersiculoModal'),
            campoComentario: el('campoComentario'),
            btnSalvarComentario: el('btnSalvarComentario'),
            btnApagarComentario: el('btnApagarComentario')
        };
    },

    carregarEstadoSalvo() {
        const salvo = localStorage.getItem('biblia_config');
        if (salvo) {
            try {
                const dados = JSON.parse(salvo);
                Object.assign(this.estado, dados);
            } catch (e) {
                console.warn('Estado salvo corrompido, usando padrões');
            }
        }
        const seletor = document.getElementById('seletorTraducao');
        if (seletor) seletor.value = this.estado.traducaoAtual;
    },

    salvarEstado() {
        localStorage.setItem('biblia_config', JSON.stringify({
            traducaoAtual: this.estado.traducaoAtual,
            tema: this.estado.tema,
            tamanhoFonte: this.estado.tamanhoFonte,
            livroAtual: this.estado.livroAtual,
            capituloAtual: this.estado.capituloAtual,
            favoritos: this.estado.favoritos,
            comentarios: this.estado.comentarios
        }));
    },

    aplicarConfiguracoes() {
        document.body.classList.remove('tema-claro', 'tema-escuro');
        document.body.classList.add(`tema-${this.estado.tema}`);
        if (this.elementos.btnAlternarTema) {
            this.elementos.btnAlternarTema.textContent = this.estado.tema === 'claro' ? '🌙' : '☀️';
        }

        document.documentElement.style.setProperty('--tamanho-fonte', `${this.estado.tamanhoFonte}px`);
        if (this.elementos.tamanhoFonteAtual) {
            this.elementos.tamanhoFonteAtual.textContent = `${this.estado.tamanhoFonte}px`;
        }
    },

    vincularEventos() {
        if (this.elementos.seletorTraducao) {
            this.elementos.seletorTraducao.addEventListener('change', (e) => {
                this.estado.traducaoAtual = e.target.value;
                this.salvarEstado();
                this.renderizarCapitulo();
            });
        }

        if (this.elementos.btnAlternarTema) {
            this.elementos.btnAlternarTema.addEventListener('click', () => {
                this.estado.tema = this.estado.tema === 'claro' ? 'escuro' : 'claro';
                this.salvarEstado();
                this.aplicarConfiguracoes();
            });
        }

        if (this.elementos.btnFonteMenos) {
            this.elementos.btnFonteMenos.addEventListener('click', () => {
                if (this.estado.tamanhoFonte > 12) {
                    this.estado.tamanhoFonte -= 2;
                    this.salvarEstado();
                    this.aplicarConfiguracoes();
                }
            });
        }
        if (this.elementos.btnFonteMais) {
            this.elementos.btnFonteMais.addEventListener('click', () => {
                if (this.estado.tamanhoFonte < 24) {
                    this.estado.tamanhoFonte += 2;
                    this.salvarEstado();
                    this.aplicarConfiguracoes();
                }
            });
        }

        const navegarAnterior = () => this.navegarCapitulo(-1);
        const navegarProximo = () => this.navegarCapitulo(1);
        if (this.elementos.btnAnteriorTopo) this.elementos.btnAnteriorTopo.addEventListener('click', navegarAnterior);
        if (this.elementos.btnAnteriorRodape) this.elementos.btnAnteriorRodape.addEventListener('click', navegarAnterior);
        if (this.elementos.btnProximoTopo) this.elementos.btnProximoTopo.addEventListener('click', navegarProximo);
        if (this.elementos.btnProximoRodape) this.elementos.btnProximoRodape.addEventListener('click', navegarProximo);

        if (this.elementos.btnVerTodos) {
            this.elementos.btnVerTodos.addEventListener('click', () => this.definirFiltro('todos'));
        }
        if (this.elementos.btnVerFavoritos) {
            this.elementos.btnVerFavoritos.addEventListener('click', () => this.definirFiltro('favoritos'));
        }
        if (this.elementos.btnVerComentarios) {
            this.elementos.btnVerComentarios.addEventListener('click', () => this.definirFiltro('comentarios'));
        }

        if (this.elementos.fecharModal) {
            this.elementos.fecharModal.addEventListener('click', () => this.fecharModalComentario());
        }
        if (this.elementos.modalComentario) {
            this.elementos.modalComentario.addEventListener('click', (e) => {
                if (e.target === this.elementos.modalComentario) this.fecharModalComentario();
            });
        }
        if (this.elementos.btnSalvarComentario) {
            this.elementos.btnSalvarComentario.addEventListener('click', () => this.salvarComentarioAtual());
        }
        if (this.elementos.btnApagarComentario) {
            this.elementos.btnApagarComentario.addEventListener('click', () => this.apagarComentarioAtual());
        }
    },

    obterChaveVersiculo(livro, capitulo, versiculo) {
        return `${livro}:${capitulo}:${versiculo}`;
    },

    definirFiltro(tipo) {
        this.estado.filtro = tipo;
        document.querySelectorAll('.btn-filtro').forEach(btn => btn.classList.remove('ativo'));
        const idBotao = `btnVer${tipo.charAt(0).toUpperCase() + tipo.slice(1)}`;
        const botaoAtivo = document.getElementById(idBotao);
        if (botaoAtivo) botaoAtivo.classList.add('ativo');
        this.renderizarCapitulo();
    },

    obterBaseDados() {
        if (typeof BIBLIA_DADOS !== 'undefined' && BIBLIA_DADOS) return BIBLIA_DADOS;
        return { livros: [], traducoes: {} };
    },

    obterNomeLivro(abrev) {
        const base = this.obterBaseDados();
        const livro = (base.livros || []).find(l => l.abrev === abrev);
        return livro ? livro.nome : abrev;
    },

    obterTotalCapitulos(abrev) {
        const base = this.obterBaseDados();
        const livro = (base.livros || []).find(l => l.abrev === abrev);
        return livro ? livro.capitulos : 1;
    },

    processarTexto(texto) {
        if (!texto) return '';
        texto = texto.replace(/\[\[red\]\]([\s\S]*?)\[\[\/red\]\]/g, '<span class="fala-divina">$1</span>');
        texto = texto.replace(/<divina>([\s\S]*?)<\/divina>/g, '<span class="fala-divina">$1</span>');
        return texto;
    },

    renderizarCapitulo() {
        const { livroAtual, capituloAtual, traducaoAtual, filtro, favoritos, comentarios } = this.estado;
        const base = this.obterBaseDados();
        const traducao = base.traducoes ? base.traducoes[traducaoAtual] : null;

        if (!traducao || !traducao.dados || !traducao.dados[livroAtual] || !traducao.dados[livroAtual][capituloAtual]) {
            this.elementos.areaLeitura.innerHTML = `
                <div style="text-align:center;padding:40px;opacity:0.6">
                    <p>📖 Texto não disponível ainda para esta tradução.</p>
                    <p style="font-size:0.85rem;margin-top:8px;">Insira os dados em biblia-dados.js</p>
                </div>
            `;
            return;
        }

        const versiculos = traducao.dados[livroAtual][capituloAtual];
        let html = '';

        versiculos.forEach((texto, idx) => {
            const num = idx + 1;
            const chave = this.obterChaveVersiculo(livroAtual, capituloAtual, num);
            const ehFavorito = !!favoritos[chave];
            const temComentario = !!comentarios[chave];

            if (filtro === 'favoritos' && !ehFavorito) return;
            if (filtro === 'comentarios' && !temComentario) return;

            const classeExtra = [];
            if (ehFavorito) classeExtra.push('favoritado');
            if (temComentario) classeExtra.push('com-comentario');

            html += `
                <div class="versiculo ${classeExtra.join(' ')}" data-versiculo="${num}">
                    <span class="versiculo-numero">${num}</span>
                    <span class="versiculo-texto">${this.processarTexto(texto)}</span>
                    <div class="versiculo-acoes">
                        <button type="button" class="btn-versiculo btn-favorito ${ehFavorito ? 'favorito-ativo' : ''}" 
                                data-chave="${chave}" title="${ehFavorito ? 'Desfavoritar' : 'Favoritar'}">
                            ${ehFavorito ? '⭐' : '☆'}
                        </button>
                        <button type="button" class="btn-versiculo btn-comentario ${temComentario ? 'tem-comentario' : ''}" 
                                data-chave="${chave}" data-texto="${encodeURIComponent(texto)}"
                                title="Comentário">
                            💬
                        </button>
                    </div>
                </div>
            `;
        });

        if (!html && filtro !== 'todos') {
            html = `<p style="text-align:center;opacity:0.6;padding:20px;">Nenhum versículo encontrado no filtro atual.</p>`;
        }

        this.elementos.areaLeitura.innerHTML = html;
        this.vincularAcoesDosVersiculos();
    },

    vincularAcoesDosVersiculos() {
        document.querySelectorAll('.btn-favorito').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const chave = e.currentTarget.dataset.chave;
                if (this.estado.favoritos[chave]) {
                    delete this.estado.favoritos[chave];
                } else {
                    this.estado.favoritos[chave] = true;
                }
                this.salvarEstado();
                this.renderizarCapitulo();
            });
        });

        document.querySelectorAll('.btn-comentario').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const chave = e.currentTarget.dataset.chave;
                const texto = decodeURIComponent(e.currentTarget.dataset.texto || '');
                this.abrirModalComentario(chave, texto);
            });
        });
    },

    atualizarInfoNavegacao() {
        const nomeLivro = this.obterNomeLivro(this.estado.livroAtual);
        const texto = `${nomeLivro} ${this.estado.capituloAtual}`;
        if (this.elementos.livroCapituloAtual) {
            this.elementos.livroCapituloAtual.textContent = texto;
        }
        if (this.elementos.livroCapituloRodape) {
            this.elementos.livroCapituloRodape.textContent = texto;
        }
    },

    navegarCapitulo(direcao) {
        const { livroAtual, capituloAtual } = this.estado;
        const base = this.obterBaseDados();
        const livros = base.livros || [];
        const indiceAtual = livros.findIndex(l => l.abrev === livroAtual);

        let novoLivro = livroAtual;
        let novoCapitulo = capituloAtual + direcao;

        if (novoCapitulo < 1) {
            if (indiceAtual > 0) {
                const livroAnterior = livros[indiceAtual - 1];
                novoLivro = livroAnterior.abrev;
                novoCapitulo = livroAnterior.capitulos;
            } else {
                return;
            }
        } else {
            const totalCaps = this.obterTotalCapitulos(livroAtual);
            if (novoCapitulo > totalCaps) {
                if (indiceAtual < livros.length - 1) {
                    const proximoLivro = livros[indiceAtual + 1];
                    novoLivro = proximoLivro.abrev;
                    novoCapitulo = 1;
                } else {
                    return;
                }
            }
        }

        this.estado.livroAtual = novoLivro;
        this.estado.capituloAtual = novoCapitulo;
        this.salvarEstado();
        this.renderizarCapitulo();
        this.atualizarInfoNavegacao();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    modalTemp: { chave: null, texto: '' },

    abrirModalComentario(chave, texto) {
        this.modalTemp.chave = chave;
        this.modalTemp.texto = texto;

        const [, , numVersiculo] = chave.split(':');
        if (this.elementos.versiculoModalNum) {
            this.elementos.versiculoModalNum.textContent = numVersiculo;
        }
        if (this.elementos.textoVersiculoModal) {
            this.elementos.textoVersiculoModal.innerHTML = this.processarTexto(texto);
        }
        if (this.elementos.campoComentario) {
            this.elementos.campoComentario.value = this.estado.comentarios[chave] || '';
        }

        if (this.elementos.modalComentario) {
            this.elementos.modalComentario.classList.remove('oculto');
        }
        if (this.elementos.campoComentario) {
            this.elementos.campoComentario.focus();
        }
    },

    fecharModalComentario() {
        this.modalTemp.chave = null;
        this.modalTemp.texto = '';
        if (this.elementos.modalComentario) {
            this.elementos.modalComentario.classList.add('oculto');
        }
    },

    salvarComentarioAtual() {
        const chave = this.modalTemp.chave;
        if (!chave) return;

        const valor = (this.elementos.campoComentario?.value || '').trim();
        if (valor) {
            this.estado.comentarios[chave] = valor;
        } else {
            delete this.estado.comentarios[chave];
        }

        this.salvarEstado();
        this.fecharModalComentario();
        this.renderizarCapitulo();
    },

    apagarComentarioAtual() {
        const chave = this.modalTemp.chave;
        if (!chave) return;

        delete this.estado.comentarios[chave];
        if (this.elementos.campoComentario) {
            this.elementos.campoComentario.value = '';
        }

        this.salvarEstado();
        this.fecharModalComentario();
        this.renderizarCapitulo();
    }
};

document.addEventListener('DOMContentLoaded', () => {
    AppBiblia.init();
});

