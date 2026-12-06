import AddView from '@/components/AddView';

export default async function AddPage({ searchParams }) {
    const params = await searchParams;
    const id = Number(params?.id);
    return <AddView editId={Number.isInteger(id) && id > 0 ? id : null} />;
}