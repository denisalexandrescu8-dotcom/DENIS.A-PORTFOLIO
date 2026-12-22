// Envío del formulario. La web es estática, así que lo recoge Web3Forms y lo manda por correo.
// La clave es pública por diseño: solo sirve para escribir al correo de Denis.
// Se gestiona en https://web3forms.com. Si se deja vacía, el formulario ofrece correo y WhatsApp.
export const WEB3FORMS_KEY: string = '2fceab4d-8808-47ce-9886-17c8e313d27e';

export interface ContactMessage {
  name: string; email: string; projectType: string; budget: string; message: string; website: string; language: string;
}

/** true si el mensaje ha salido; false si hay que ofrecer correo o WhatsApp. */
export async function sendContact(m: ContactMessage): Promise<boolean> {
  if (m.website) return true; // campo trampa: solo lo rellenan los bots
  if (!WEB3FORMS_KEY) return false;
  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      access_key: WEB3FORMS_KEY,
      subject: `Nuevo proyecto de ${m.name} (${m.projectType})`,
      name: m.name,
      email: m.email, // Web3Forms responde a esta dirección
      'Tipo de encargo': m.projectType,
      'Presupuesto orientativo': m.budget,
      message: m.message,
      Idioma: m.language,
    }),
  });
  const data = await response.json().catch(() => ({}));
  return response.ok && data.success === true;
}
