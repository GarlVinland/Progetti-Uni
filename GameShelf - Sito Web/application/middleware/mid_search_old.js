
const mid_search = async (req, res) => {
    const query = req.query.q;

    const params = new URLSearchParams({
        key: process.env.RAWG_API_KEY,
        search: query,
        page_size: 25,
        search_precise: false,
    });

    try{

        const url = `https://api.rawg.io/api/games?${params.toString()}`;
    
        const response = await fetch(url);

        if(!response.ok){
            throw new Error(`RAWG error: ${response.status}`);
        }

        const data = await response.json();
        res.render("pages/search", {
            games: data.results,
            query: query,
            user: req.user || null 
        });

    }catch(err){
        console.error('Errore ricerca RAWG:', err.message);
        res.status(500).render("pages/search", {
            games: [],
            query: query,
            user: req.user || null 
        });
    }
};

module.exports = mid_search;