// Lo interactivo del sitio. Todo es un agregado: sin este archivo se lee y se usa igual
// (tabla de precios fija, los dos números del gráfico a la vista y nada oculto).
(function () {
  var raiz = document.documentElement;
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  raiz.classList.add('js');

  // La calculadora de precio (PLAN_SITIO.md, sección 5). Las cuentas van en millonésimos de dólar, sin decimales.
  function calculadora(caja) {
    var micro = function (v) { return Math.round(parseFloat(v) * 1e6); };
    var precio = micro(caja.dataset.precio);
    var arranque = micro(caja.dataset.arranque);
    var credito = micro(caja.dataset.credito);
    var campo = caja.querySelector('input');
    var costo = caja.querySelector('[data-costo]');
    var si = caja.querySelector('[data-entra="si"]');
    var no = caja.querySelector('[data-entra="no"]');
    var medidor = caja.querySelector('.medidor');
    var formato = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

    function calcular() {
      var n = Math.floor(Number(campo.value));
      var valido = n >= 1 && n <= Number(campo.max);
      var total = arranque + n * precio;
      costo.textContent = valido ? formato.format(Math.round(total / 1e4) / 100) : 'Type a number from 1 to 1,000,000.';
      si.hidden = !valido || total > credito;
      no.hidden = !valido || total <= credito;
      medidor.style.setProperty('--uso', valido ? Math.min(1, total / credito) : 0);
    }

    campo.addEventListener('input', calcular);
    calcular();
    caja.hidden = false;
    document.querySelector('[data-sin-js]').hidden = true;
  }

  // El gráfico de dos lecturas: las filas se reordenan y cada una viaja a su lugar nuevo.
  function grafico(demo) {
    var lista = demo.querySelector('.demo__filas');
    var botones = demo.querySelectorAll('[data-modo]');

    function ver(modo) {
      var filas = Array.prototype.slice.call(lista.children);
      var antes = filas.map(function (f) { return f.getBoundingClientRect().top; });
      var dato = modo === '1' ? 'b' : 'a';
      lista.dataset.ver = modo;
      botones.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.modo === modo)); });
      filas.slice().sort(function (x, y) { return y.dataset[dato] - x.dataset[dato]; })
        .forEach(function (f) { lista.appendChild(f); });
      if (quieto) return;
      filas.forEach(function (f, i) {
        var salto = antes[i] - f.getBoundingClientRect().top;
        if (salto) {
          f.animate([{ transform: 'translateY(' + salto + 'px)' }, { transform: 'none' }],
            { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
        }
      });
    }

    botones.forEach(function (b) { b.addEventListener('click', function () { ver(b.dataset.modo); }); });
  }

  // Aparición al bajar: solo espera lo que está debajo de la pantalla al abrir.
  function aparecer() {
    var todos = document.querySelectorAll('.aparece');
    if (quieto || !('IntersectionObserver' in window)) {
      todos.forEach(function (e) { e.classList.add('visto'); });
      return;
    }
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (x) {
        if (!x.isIntersecting) return;
        x.target.classList.add('visto');
        x.target.classList.remove('espera');
        observador.unobserve(x.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    // Primero se mide todo y después se cambia: mezclarlo obliga a recalcular la página por cada elemento.
    Array.prototype.filter.call(todos, function (e) { return e.getBoundingClientRect().top > innerHeight; })
      .forEach(function (e) { e.classList.add('espera'); });
    todos.forEach(function (e) { observador.observe(e); });
  }

  document.querySelectorAll('.calculadora').forEach(calculadora);
  document.querySelectorAll('[data-demo]').forEach(grafico);
  aparecer();
})();
