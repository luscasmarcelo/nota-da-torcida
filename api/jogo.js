// Busca na ESPN o último jogo encerrado do Vasco e devolve no formato do app.
// Fonte não oficial: pode mudar sem aviso. Se falhar, o app usa o jogo salvo no index.html.
const TIME = '3454'; // Vasco na ESPN
const TECNICO = 'Pedro Emanuel'; // a ESPN não informa: troque aqui quando mudar
const BASE = 'https://site.api.espn.com/apis/site/v2/sports/soccer';

// Nomes que a torcida usa, pelo código do jogador na ESPN
const APELIDOS = {
  337099: 'Robert Renan', 43711: 'Puma Rodríguez', 318606: 'Loide Augusto',
  317383: 'Saldivia', 336485: 'Lescano',
};
const CAMPEONATOS = {
  'bra.1': 'Brasileirão', 'bra.camp.carioca': 'Carioca', 'bra.copa_do_brazil': 'Copa do Brasil',
  'conmebol.sudamericana': 'Sul-Americana', 'conmebol.libertadores': 'Libertadores', 'club.friendly': 'Amistoso',
};

async function espn(caminho) {
  const r = await fetch(BASE + caminho, { signal: AbortSignal.timeout(7000) });
  if (!r.ok) throw new Error(`ESPN respondeu ${r.status}`);
  return r.json();
}

// Setor (0 gol, 1 defesa, 2 meio, 3 ataque), lado (direita para esquerda) e nome da posição
export function posicao(p = {}) {
  const n = p.name || '', a = p.abbreviation || '';
  const esq = /left/i.test(n), dir = /right/i.test(n), centro = /cent(er|re|ral)/i.test(n);
  const lado = dir ? (centro ? 1 : 0) : esq ? (centro ? 3 : 4) : 2;
  const s = esq ? 'esquerd' : 'direit';
  if (/goalkeeper/i.test(n) || a === 'G') return { setor: 0, lado, nome: 'Goleiro' };
  if (/back/i.test(n) && (esq || dir) && !centro) return { setor: 1, lado, nome: `Lateral-${s}o` };
  if (/defender|back|sweeper/i.test(n)) return { setor: 1, lado, nome: 'Zagueiro' };
  if (/forward|striker|wing/i.test(n) || /attacking/i.test(n) && (esq || dir))
    return { setor: 3, lado, nome: (esq || dir) && !centro ? `Ponta-${s}a` : 'Atacante' };
  if (/defensive/i.test(n)) return { setor: 2, lado, nome: 'Volante' };
  return { setor: 2, lado, nome: 'Meio-campo' };
}

const entrou = j => j.subbedIn === true || j.subbedIn?.didSub === true;
const limpa = s => String(s || '').replace(/[,\n]/g, ' ').trim();

export function montar(evento, resumo) {
  const c = evento.competitions[0];
  const lado = l => c.competitors.find(t => t.homeAway === l);
  const casa = lado('home'), fora = lado('away');
  const elenco = resumo.rosters?.find(r => String(r.team?.id) === TIME)?.roster || [];
  const nome = j => limpa(APELIDOS[j.athlete.id] || j.athlete.displayName);
  const titulares = elenco.filter(j => j.starter);
  if (titulares.length !== 11) return null; // escalação ainda incompleta
  const linhas = titulares.map(j => ({ n: nome(j), ...posicao(j.position) }))
    .sort((a, b) => a.setor - b.setor || a.lado - b.lado).map(j => `${j.n}, ${j.nome}`);
  elenco.filter(j => !j.starter && entrou(j)).forEach(j => linhas.push(`${nome(j)}, Entrou no jogo`));
  if (TECNICO) linhas.push(`${TECNICO}, Técnico`);
  const d = new Date(evento.date), fmt = o => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', ...o }).format(d);
  const time = t => String(t.team.id) === TIME ? 'Vasco' : limpa(t.team.shortDisplayName || t.team.displayName);
  const gols = t => String(t.score?.displayValue ?? t.score?.value ?? t.score ?? '');
  const camp = CAMPEONATOS[evento.league?.slug] || limpa(evento.league?.name) || 'Jogo';
  return {
    gid: `espn-${evento.id}`, home: time(casa), away: time(fora), hg: gols(casa), ag: gols(fora),
    comp: `${camp} ${fmt({ year: 'numeric' })}, ${fmt({ day: 'numeric', month: 'long' })}`, squad: linhas.join('\n'),
  };
}

export async function ultimoJogo() {
  const ano = new Date().getFullYear();
  for (const q of ['', `?season=${ano}`, `?season=${ano - 1}`]) {
    const { events = [] } = await espn(`/all/teams/${TIME}/schedule${q}`);
    const fim = events.filter(e => e.competitions?.[0]?.status?.type?.completed && e.competitions[0].status.type.name !== 'STATUS_POSTPONED' && e.competitions[0].status.type.name !== 'STATUS_CANCELED')
      .sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3);
    for (const e of fim) {
      try {
        const jogo = montar(e, await espn(`/${e.league?.slug || 'all'}/summary?event=${e.id}`));
        if (jogo) return jogo;
      } catch (err) { console.error(e.id, err.message); }
    }
  }
  return null;
}

export default async function handler(req, res) {
  try {
    const jogo = await ultimoJogo();
    if (!jogo) throw new Error('nenhum jogo com escalação completa');
    // Uma consulta por minuto atende todos os torcedores
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=600, stale-if-error=86400');
    res.status(200).json(jogo);
  } catch (err) {
    console.error(err);
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ erro: 'ESPN indisponível' });
  }
}
