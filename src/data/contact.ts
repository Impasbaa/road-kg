/**
 * The team's contact channels for the bottom-right button.
 * Fill these in; a channel left empty is not shown, and with all three empty the button hides.
 *  - whatsapp: international number, digits only, e.g. '996700123456'
 *  - instagram: handle without @
 *  - email: address
 */
export const CONTACT = {
  whatsapp: '996770160902',
  instagram: '',
  email: '',
};

export const hasContact = () => Boolean(CONTACT.whatsapp || CONTACT.instagram || CONTACT.email);
