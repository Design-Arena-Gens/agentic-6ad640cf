import SpiderAnimation from '@/components/SpiderAnimation';

const highlightFacts = [
  'Backflip completo em 360° com física fluida',
  'Impacto flamejante inspirado nos quadrinhos',
  'Cenário noturno de Nova York estilizado'
];

export default function Home() {
  return (
    <main className="page-shell">
      <section className="hero-section">
        <div className="hero-copy">
          <span className="badge">Cena exclusiva</span>
          <h1>Homem-Aranha em Mortal Flamejante</h1>
          <p>
            Acompanhe o Amigão da Vizinhança executar um mortal para trás com um
            chute em chamas que ilumina os prédios de Nova York. Uma experiência
            cinematográfica criada sob medida para a web.
          </p>
          <ul>
            {highlightFacts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </div>
        <div className="hero-visual">
          <SpiderAnimation />
        </div>
      </section>
      <section className="info-section">
        <article className="info-card">
          <h2>Como foi feito</h2>
          <p>
            A animação combina arte vetorial, partículas em tempo real e um
            movimento corporal detalhado para capturar a acrobacia clássica do
            Homem-Aranha. Cada quadro é desenhado em canvas nativo para obter
            suavidade cinematográfica e efeitos flamejantes responsivos.
          </p>
        </article>
        <article className="info-card">
          <h2>Destaques técnicos</h2>
          <p>
            O canvas reage ao tamanho da tela, sincroniza faíscas de fogo com o
            impulso do chute e mantém uma paleta fiel ao uniforme vermelho e
            azul. A cena inteira roda em qualquer lugar, pronta para ser
            exibida no seu navegador.
          </p>
        </article>
      </section>
    </main>
  );
}
