import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function CustomerProfilePage() {
  const session = await auth();
  const userData = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          name: true,
          email: true,
          createdAt: true,
          customer: {
            select: {
              name: true,
              email: true,
              phone: true,
              nif: true,
              addresses: {
                where: { isDefault: true },
                take: 1,
              },
            },
          },
        },
      })
    : null;

  const customer = userData?.customer;

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">Perfil</h1>

      <div className="max-w-lg space-y-6">
        <section className="border rounded-xl p-5 bg-white space-y-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Conta</h2>
          <Row label="Nome" value={userData?.name} />
          <Row label="E-mail" value={userData?.email} />
          <Row
            label="Membro desde"
            value={userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString("pt-PT") : undefined}
          />
        </section>

        {customer && (
          <section className="border rounded-xl p-5 bg-white space-y-3">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Dados do cliente</h2>
            <Row label="Nome" value={customer.name} />
            <Row label="E-mail" value={customer.email} />
            <Row label="Telefone" value={customer.phone} />
            <Row label="NIF" value={customer.nif} />
          </section>
        )}

        {customer?.addresses[0] && (
          <section className="border rounded-xl p-5 bg-white space-y-3">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Morada principal</h2>
            <Row label="Rua" value={customer.addresses[0].line1} />
            {customer.addresses[0].line2 && <Row label="" value={customer.addresses[0].line2} />}
            <Row label="Cidade" value={customer.addresses[0].city} />
            <Row label="Código Postal" value={customer.addresses[0].postalCode} />
          </section>
        )}

        {!customer && (
          <p className="text-sm text-gray-400">
            Ainda não tens um perfil de cliente associado. Contacta-nos para completar os teus dados.
          </p>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="flex gap-4 text-sm">
      {label && <span className="w-32 text-gray-400 shrink-0">{label}</span>}
      <span className="text-gray-700">{value}</span>
    </div>
  );
}
