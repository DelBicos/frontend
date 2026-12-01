import { loadStripe } from '@stripe/stripe-js/pure';
import * as webStripe from '../stripe.web';

jest.mock('@stripe/stripe-js/pure', () => ({
  loadStripe: jest.fn(() => Promise.resolve({ id: 'stripe' })),
}));
jest.mock('@config/varEnvs', () => ({
  STRIPE_PUBLISHABLE_KEY: 'pk_test_exemplo',
}));

// requireActual: o resolvedor do ESLint escolheria o stripe.web.ts.
const nativeStripe =
  jest.requireActual<typeof import('../stripe')>('../stripe');

describe('stripe', () => {
  it('no app nativo nao carrega o Stripe.js e repassa a chave', () => {
    expect(nativeStripe.getStripe()).toBeNull();
    expect(nativeStripe.STRIPE_PUBLISHABLE_KEY).toBe('pk_test_exemplo');
  });

  it('no web so carrega o Stripe.js quando uma tela de pagamento pede', async () => {
    // Importar o modulo nao carrega o Stripe.js (nem o assistente de teste).
    expect(loadStripe).not.toHaveBeenCalled();

    const first = webStripe.getStripe();
    const second = webStripe.getStripe();

    expect(loadStripe).toHaveBeenCalledTimes(1);
    expect(loadStripe).toHaveBeenCalledWith('pk_test_exemplo');
    expect(second).toBe(first);
    await expect(first).resolves.toEqual({ id: 'stripe' });
  });
});
