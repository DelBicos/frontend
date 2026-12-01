// O ponto de entrada "pure" só injeta o script do Stripe quando loadStripe
// é chamado; o principal injeta assim que o módulo é importado.
import { loadStripe } from '@stripe/stripe-js/pure';
import type { Stripe } from '@stripe/stripe-js';
import { STRIPE_PUBLISHABLE_KEY } from '@config/varEnvs';

let stripePromise: Promise<Stripe | null> | null = null;

/**
 * Carrega o Stripe.js só quando uma tela de pagamento precisa dele, e uma
 * única vez. Carregado na abertura do app, com chave de teste, o Stripe
 * desenha em todas as páginas o assistente de modo de teste (botão
 * "stripe" no canto inferior direito), em cima do botão do assistente.
 */
export function getStripe(): Promise<Stripe | null> {
  if (!stripePromise) stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);
  return stripePromise;
}
