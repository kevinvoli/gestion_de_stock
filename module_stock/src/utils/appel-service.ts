import axios from 'axios';

/** Envoie un message à un autre service en passant par la gateway, qui connaît leurs adresses. */
export async function appelerService<T = any>(service: string, commande: string, data: any): Promise<T> {
  const gateway = process.env.GATEWAY_URL || 'http://127.0.0.1:3003';
  const reponse = await axios.post(
    `${gateway}/interne/appel`,
    { service, commande, data },
    { headers: { 'x-service-key': process.env.SERVICE_API_KEY }, timeout: 10000 },
  );
  return reponse.data;
}
