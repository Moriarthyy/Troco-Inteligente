const notas = [100,50,20,10,5,2,1,0.5,0.25,0.1,0.05,0.01];
let caixa = [0,0,0,0,0,0,0,0,0,0,0,0];
let trocoAtual = {};

function carregarTabelas() {
  const tCedulas = document.querySelector('#tabelaCedulas tbody');
  const tMoedas = document.querySelector('#tabelaMoedas tbody');
  tCedulas.innerHTML = '';
  tMoedas.innerHTML = '';

  notas.forEach((valor, i) => {
    const qtd = caixa[i];
    const linha = `<tr><td>R$ ${valor.toFixed(2)}</td><td><input type="number" min="0" value="${qtd}"></td></tr>`;
    if (valor >= 1) tCedulas.innerHTML += linha;
    else tMoedas.innerHTML += linha;
  });
}

function calcularTroco() {
  const tCedulas = document.querySelector('#tabelaCedulas tbody');
  const tMoedas = document.querySelector('#tabelaMoedas tbody');
  const resultadoDiv = document.getElementById('confirmarTroco');

  const linhas = [...tCedulas.querySelectorAll('tr'), ...tMoedas.querySelectorAll('tr')];

  let valorCompra = parseFloat(document.getElementById('valorCompra').value.replace(',', '.'));
  let valorPago = parseFloat(document.getElementById('valorPago').value.replace(',', '.'));

  if (isNaN(valorCompra) || isNaN(valorPago)) {
    resultadoDiv.textContent = 'Por favor, insira valores válidos!';
    return;
  }

  let troco = Math.round((valorPago - valorCompra) * 100);
  if (troco < 0) {
    resultadoDiv.textContent = 'Valor pago insuficiente!';
    return;
  }

  trocoAtual = {};

  linhas.forEach(linha => {
    const valor = parseFloat(linha.querySelector('td').textContent.replace('R$', '').replace(',', '.'));
    const qtdDisponivel = parseInt(linha.querySelector('input').value);
    const qtdNecessaria = Math.floor(troco / Math.round(valor*100));
    const qtdUsada = Math.min(qtdNecessaria, qtdDisponivel);

    if (qtdUsada > 0) {
      trocoAtual[valor] = qtdUsada;
      troco -= qtdUsada * Math.round(valor*100);
    }
  });

  if (troco > 0) {
    resultadoDiv.textContent = `Não é possível dar troco exato. Faltam R$ ${(troco/100).toFixed(2)}`;
  } else {
    let texto = 'Troco:\n';
    for (const [valor, qtd] of Object.entries(trocoAtual)) {
      texto += `${qtd} x R$ ${parseFloat(valor).toFixed(2)}\n`;
    }
    resultadoDiv.innerHTML = `<pre>${texto}</pre>
      <button onclick="darTroco()">Troco dado</button>`;
  }
}

function darTroco() {
  const tCedulas = document.querySelector('#tabelaCedulas tbody');
  const tMoedas = document.querySelector('#tabelaMoedas tbody');
  const linhas = [...tCedulas.querySelectorAll('tr'), ...tMoedas.querySelectorAll('tr')];

  linhas.forEach((linha, i) => {
    const valor = parseFloat(linha.querySelector('td').textContent.replace('R$', '').replace(',', '.'));
    const index = notas.indexOf(valor);
    if (trocoAtual[valor]) {
      let qtdDigitada = parseInt(linha.querySelector('input').value);
      caixa[index] = qtdDigitada - trocoAtual[valor];
      if (caixa[index] < 0) caixa[index] = 0;
    } else {
      caixa[index] = parseInt(linha.querySelector('input').value);
    }
  });

  carregarTabelas();
  document.getElementById('confirmarTroco').innerHTML = 'Troco entregue e estoque atualizado!';
}
carregarTabelas()