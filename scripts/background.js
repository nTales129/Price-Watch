const DISCORD_WEBHOOK_URL = 'https://discord.com/api/webhooks/1402244407557619853/jrssVx_oBJIrmtbyKwyJosKfjdGNaKj5PDHX7StMdg2NF1GrytFWZ0cMRc-Ur90xCNLl';

chrome.alarms.create('checkPrices', { periodInMinutes: 60 });

chrome.alarms.onAlarm.addListener(async () => {
  const { products = [] } = await chrome.storage.local.get('products');
  if (!products.length) return;

  for (const product of products) {
    try {
      const response = await fetch(product.url);
      const html = await response.text();
      const currentPrice = extractPrice(html);

      if (currentPrice && currentPrice < product.targetPrice) {
        const message = `🔔 O preço do produto caiu!\n\n📦 Produto: ${product.url}\n💰 Novo preço: R$${currentPrice.toFixed(2)}\n🎯 Alvo: R$${product.targetPrice.toFixed(2)}`;

        // Enviar para o Discord
        if (DISCORD_WEBHOOK_URL && DISCORD_WEBHOOK_URL.startsWith('https://discord.com/api/webhooks/')) {
          const discordResponse = await fetch(DISCORD_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content: message }),
          });

          if (!discordResponse.ok) {
            console.error('❌ Erro ao enviar mensagem ao Discord:', discordResponse.status);
          } else {
            console.log('✅ Notificação enviada ao Discord.');
          }
        }

        product.lastPrice = currentPrice;
        await chrome.storage.local.set({ products });
      }
    } catch (error) {
      console.error('❌ Erro ao verificar o preço:', error);
    }
  }
});

function extractPrice(html) {
  const regex = /(?:["'€$£¥₹R\$]|\s)?(\d{1,3}(?:[\.,]\d{3})*(?:[\.,]\d{2}))/g;
  const match = regex.exec(html);
  if (match) {
    const clean = match[1].replace(/\./g, '').replace(',', '.');
    const price = parseFloat(clean);
    return price > 0 ? price : null;
  }
  return null;
}

