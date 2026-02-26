import { Request, Response } from 'express';
import { reconcileIdentity } from '../services/identity.service';

export const identifyContact = async (req: Request, res: Response) => {
  try {
    const { email, phoneNumber } = req.body;

    if (!email && !phoneNumber) {
      return res.status(400).json({ error: 'Either email or phoneNumber must be provided.' });
    }

    const contactResponse = await reconcileIdentity({
      email: email ? String(email) : null,
      phoneNumber: phoneNumber ? String(phoneNumber) : null,
    });

    return res.status(200).json({ contact: contactResponse });
  } catch (error) {
    console.error('Error in identifyContact:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};
