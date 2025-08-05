const DISCORD_WEBHOOK_URL = 'https://discord.com/api/webhooks/1402244407557619853/jrssVx_oBJIrmtbyKwyJosKfjdGNaKj5PDHX7StMdg2NF1GrytFWZ0cMRc-Ur90xCNLl';
//formulário

document.getElementById('product-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const url = document.getElementById('url').value;
  const targetPrice = parseFloat(document.getElementById('target-price').value);
  const { products = [] } = await chrome.storage.local.get('products');

  products.push({ url, targetPrice, lastPrice: null });
  await chrome.storage.local.set({ products });

  document.getElementById('product-form').reset();
  renderList();
});

document.getElementById('clear-all').addEventListener('click', async () => {
  await chrome.storage.local.remove('products');
  renderList();
});

// render lista de produtos 
async function renderList() {
  const list = document.getElementById('product-list');
  list.innerHTML = '';

  const { products = [] } = await chrome.storage.local.get('products');

  if (products.length === 0) {
    list.innerHTML = '<li>Nenhum produto monitorado.</li>';
    return;
  }

  for (const product of products) {
    const li = document.createElement('li');
    li.textContent = `${product.url} - R$${product.targetPrice.toFixed(2)}`;
    list.appendChild(li);
  }
}

document.getElementById('product-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const url = document.getElementById('url').value;
  const targetPrice = parseFloat(document.getElementById('target-price').value);
  const { products = [] } = await chrome.storage.local.get('products');

  products.push({ url, targetPrice, lastPrice: null });
  await chrome.storage.local.set({ products });

  //mensagem discord produto 
  enviarMensagemDiscord(`🆕 Produto adicionado para monitoramento:\n${url}\nPreço alvo: R$${targetPrice.toFixed(2)}`);

  document.getElementById('product-form').reset();
  renderList();
});


//mensagem discord webhook

function enviarMensagemDiscord(texto) {
  fetch(DISCORD_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content: texto })
  })
    .then(res => {
      if (!res.ok) throw new Error(`Erro ao enviar mensagem: ${res.status} ${res.statusText}`);
      
      return res.text(); 
    })
    .then(data => {
      console.log(' Enviado ao Discord:', data);
      const statusEl = document.getElementById('discord-status');
      if (statusEl) statusEl.textContent = ' Mensagem enviada com sucesso!';
    })
    .catch(err => {
      console.error(' Erro:', err);
      const statusEl = document.getElementById('discord-status');
      if (statusEl) statusEl.textContent = ' Erro ao enviar: ' + err.message;
    });
}

document.getElementById('test-discord').addEventListener('click', () => {
  enviarMensagemDiscord('Teste de mensagem Discord!');
});

renderList();
