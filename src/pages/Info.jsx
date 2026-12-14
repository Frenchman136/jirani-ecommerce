import { Card, Page } from '../components/ui'
import { APP_NAME, AUTO_RELEASE_HOURS } from '../config'

// DRAFT TEXT. A lawyer must review the terms and privacy notice before launch.
// Replace everything in [SQUARE BRACKETS] with the client's real details.
const pages = {
  help: {
    title: 'Help and contact',
    sections: [
      ['How your money is protected', '1. You pay. 2. The money is held, and the seller cannot withdraw it. 3. A rider delivers, or the provider finishes the job. 4. You confirm, and they are paid.'],
      ['When does the seller get my money?', `After you confirm you are satisfied. If you neither confirm nor report a problem within ${AUTO_RELEASE_HOURS} hours of delivery or job completion, it is released.`],
      ['Who can sell or deliver?', 'People who send their documents and are approved.'],
      ['Contact us', 'Phone: [SUPPORT PHONE]. Email: [SUPPORT EMAIL]. Hours: [SUPPORT HOURS].'],
      ['Paying safely', 'Pay only through the website. Money paid directly to a seller or rider is not protected.'],
      ['Delivery code', 'Give your 4-digit code to the rider only after you have your items.'],
      ['Cancelling', 'You can cancel for a full refund before a seller accepts a product order, or before a paid service job starts.'],
      ['Something went wrong', 'Open the order and choose "Report a problem". The money stays held while it is reviewed.'],
    ],
  },
  terms: {
    title: 'Terms of use',
    draft: true,
    sections: [
      ['Who we are', `${APP_NAME} is run by [COMPANY NAME], [ADDRESS]. It connects customers with independent sellers, service providers and transporters.`],
      ['Accounts and verification', 'Give true information and keep your sign-in secure. Verification checks documents; it does not guarantee quality or conduct.'],
      ['Payments', `Payments are held by [LICENSED PAYMENT PARTNER] until the customer confirms. If there is no response or report within ${AUTO_RELEASE_HOURS} hours of delivery or job completion, the payment is released.`],
      ['Cancellations and refunds', 'A full refund applies when cancelled before a seller accepts a product order or before a paid service job starts. Sellers may decline, and the customer is refunded.'],
      ['Disputes', '[COMPANY NAME] reviews reports and may release or refund the payment. [APPEAL PROCESS AND TIME LIMITS].'],
      ['Not allowed', 'Illegal or unsafe goods and services, false listings, fake reviews and taking payments outside the platform.'],
      ['Fees, liability and law', '[PLATFORM FEES]. [LIABILITY TERMS]. These terms are governed by the laws of Kenya.'],
    ],
  },
  privacy: {
    title: 'Privacy notice',
    draft: true,
    sections: [
      ['Who is responsible', '[COMPANY NAME], [ADDRESS], is responsible for your data. Contact: [PRIVACY EMAIL].'],
      ['What we collect', 'Name, phone number, delivery addresses, orders, chat messages, reviews and photos. Sellers, providers and transporters also give identity and business documents and a business location.'],
      ['Why we use it', 'To run accounts, verify businesses, arrange deliveries, handle payments and disputes, and prevent fraud. [LEGAL BASIS FOR EACH USE].'],
      ['Who sees it', 'Buyers see public business details. Sellers and riders see what they need to fulfil an order. Home and travelling businesses show only an approximate area. We also share with [PAYMENT, SMS, HOSTING AND MAP PROVIDERS].'],
      ['Storage', 'Data is kept for [RETENTION PERIODS] and stored in [COUNTRIES]. [SECURITY MEASURES].'],
      ['Your rights', 'Under the Data Protection Act, 2019 you may ask to be informed about, access, correct or delete your data, and object to its use. Contact [PRIVACY EMAIL]. You may also complain to the Office of the Data Protection Commissioner.'],
    ],
  },
}

export default function Info({ page }) {
  const { title, draft, sections } = pages[page]
  return (
    <Page title={title} narrow>
      {draft && <p className="rounded-xl bg-held-bg p-3 text-sm text-held">Draft for review. This is not final and has not been checked by a lawyer.</p>}
      {sections.map(([heading, text]) => (
        <Card key={heading}>
          <h2 className="font-bold">{heading}</h2>
          <p className="mt-1 text-muted">{text}</p>
        </Card>
      ))}
    </Page>
  )
}
