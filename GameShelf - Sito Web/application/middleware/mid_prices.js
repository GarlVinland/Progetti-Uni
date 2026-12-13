'use strict';

/* conversione prezzi*/
function formatCurrency(priceObj) {
    if (!priceObj || priceObj.amount === undefined){
        return 'N/D';
    } 

    const amount = priceObj.amount;
    const currency = priceObj.currency || 'EUR';

    switch (currency) {
        case 'EUR': return `${amount} €`;
        case 'USD': return `$${amount}`;
        case 'GBP': return `£${amount}`;
        default: return `${amount} ${currency}`;
    }
}

/* parametri per titoli con numeri*/
function getTitleVariations(rawTitle) {
    if (!rawTitle){
         return [];
    }
    
    const clean = rawTitle
        .replace(/\s*\(\d{4}\).*/g, '')
        .replace(/\s*\(.*?\)/g, '')
        .trim();

    const roman = clean
        .replace(/\b2\b/gi, 'II')
        .replace(/\b3\b/gi, 'III')
        .replace(/\b4\b/gi, 'IV')
        .replace(/\b5\b/gi, 'V');

    return Array.from(new Set([clean, roman, rawTitle.trim()])).filter(Boolean);
}

/*fetch a api per prezzi*/
async function mid_game_prices(req, res) {
    const rawTitle = req.query.title;
    const apiKey = (process.env.ITAD_CLIENT_ID || process.env.ITAD_API_KEY || process.env.GG_DEALS_API_KEY || '').trim();

    if (!rawTitle) {
        return res.json({ success: false, error: 'Game title missing' });
    }

    if (!apiKey) {
        console.error('Prices: API key not found');
        return res.json({ success: false, error: 'API key not found' });
    }

    const variations = getTitleVariations(rawTitle);
    let gameId = null;

    try {
        for (const titleVar of variations) {
            if (gameId) {
                break;
            }

            const lookupUrl = `https://api.isthereanydeal.com/games/lookup/v1?key=${apiKey}&title=${encodeURIComponent(titleVar)}`;
            const lookupRes = await fetch(lookupUrl, { headers: { 'User-Agent': 'MyGameInfoApp/1.0' } });

            if (lookupRes.ok) {
                const lookupData = await lookupRes.json();
                if (lookupData && lookupData.found && lookupData.game && lookupData.game.id) {
                    gameId = lookupData.game.id;
                }
            }
        }

        if (!gameId) {
            for (const titleVar of variations) {
                if (gameId){
                    break;
                }

                const searchUrl = `https://api.isthereanydeal.com/games/search/v1?key=${apiKey}&title=${encodeURIComponent(titleVar)}`;
                const searchRes = await fetch(searchUrl, { headers: { 'User-Agent': 'MyGameInfoApp/1.0' } });

                if (searchRes.ok) {
                    const searchData = await searchRes.json();
                    if (Array.isArray(searchData) && searchData.length > 0 && searchData[0].id) {
                        gameId = searchData[0].id;
                    }
                }
            }
        }

        if (!gameId) {
            return res.json({ success: false, message: 'Game not found' });
        }

        const countriesToTry = ['IT', 'US', 'GB'];

        for (const country of countriesToTry) {
            const pricesUrl = `https://api.isthereanydeal.com/games/prices/v2?key=${apiKey}&country=${country}`;

            const pricesRes = await fetch(pricesUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'User-Agent': 'MyGameInfoApp/1.0' },
                body: JSON.stringify([gameId])
            });

            if (pricesRes.ok) {
                const data = await pricesRes.json();
                if (Array.isArray(data) && data.length > 0 && data[0].deals && data[0].deals.length > 0) {
                    const bestDeal = data[0].deals[0];
                    const historicalLowObj = data[0].historicalLow;

                    return res.json({
                        success: true,
                        deal: {
                            price: formatCurrency(bestDeal.price),
                            historicalLow: formatCurrency(historicalLowObj || bestDeal.price),
                            store: bestDeal.shop?.name || 'Store online',
                            url: bestDeal.url || '#'
                        }
                    });
                }
            }
        }

        for (const country of countriesToTry) {
            const overviewUrl = `https://api.isthereanydeal.com/games/overview/v2?key=${apiKey}&country=${country}`;

            const overviewRes = await fetch(overviewUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'User-Agent': 'MyGameInfoApp/1.0' },
                body: JSON.stringify([gameId])
            });

            if (overviewRes.ok) {
                const overviewData = await overviewRes.json();
                if (Array.isArray(overviewData) && overviewData.length > 0 && overviewData[0].current && overviewData[0].current.price) {
                    const item = overviewData[0];
                    return res.json({
                        success: true,
                        deal: {
                            price: formatCurrency(item.current.price),
                            historicalLow: formatCurrency(item.lowest ? item.lowest.price : item.current.price),
                            store: item.current.shop?.name || 'Store online',
                            url: item.current.url || '#'
                        }
                    });
                }
            }
        }

        return res.json({ success: false, message: 'No deals found' });

    } catch (err) {
        console.error('Prices:', err);
        return res.status(500).json({ success: false, error: 'Error fetching pricies' });
    }
}

module.exports = { mid_game_prices };