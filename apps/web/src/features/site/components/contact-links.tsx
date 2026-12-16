export const PhoneLink = ({ n }: { n: string }) => (
  <a
    href={`tel:${n.replace(/\s/g, '')}`}
    className="whitespace-nowrap text-primary hover:underline"
  >
    {n}
  </a>
);

export const EmailLink = ({ e }: { e: string }) => (
  <a href={`mailto:${e}`} className="break-all text-primary hover:underline">
    {e}
  </a>
);
