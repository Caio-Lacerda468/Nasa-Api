const express = require('express');
const axios = require('axios');

const app = express();
const PORT = 3000;

// Configurações
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

// Página inicial
app.get('/', (req, res) => {
    res.render('index', {
        imagens: [],
        busca: '',
        erro: null
    });
});

// Busca imagens da NASA
app.post('/buscar', async (req, res) => {
    const astro = req.body.astro?.trim();

    if (!astro) {
        return res.render('index', {
            imagens: [],
            busca: '',
            erro: 'Por favor, digite o nome de um astro.'
        });
    }

    try {
        const response = await axios.get(
            `https://images-api.nasa.gov/search?q=${encodeURIComponent(astro)}&media_type=image`
        );

        const itens = response.data?.collection?.items || [];

        const imagens = itens
            .filter(item =>
                item.links &&
                item.links.length > 0 &&
                item.links[0].href
            )
            .slice(0, 10)
            .map(item => ({
                url: item.links[0].href,
                titulo: item.data?.[0]?.title || 'Sem título',
                descricao: item.data?.[0]?.description || 'Sem descrição disponível.'
            }));

        console.log(`Busca: ${astro}`);
        console.log(`Imagens encontradas: ${imagens.length}`);

        res.render('index', {
            imagens,
            busca: astro,
            erro: imagens.length === 0
                ? 'Nenhuma imagem encontrada.'
                : null
        });

    } catch (error) {
        console.error('Erro ao acessar a API da NASA:', error.message);

        res.render('index', {
            imagens: [],
            busca: astro,
            erro: 'Erro ao conectar com a API da NASA.'
        });
    }
});

// Inicialização do servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});