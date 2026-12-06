import TransactionDetail from '@/components/TransactionDetail';

export default async function TransactionPage({ params }) {
    const { id } = await params;
    const numId = Number(id);
    return <TransactionDetail id={Number.isInteger(numId) && numId > 0 ? numId : null} />;
}