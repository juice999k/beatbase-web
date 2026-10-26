import { useParams } from 'react-router-dom';
import Catalog from './Catalog';

export default function CategoryView() {
  const { categoryId } = useParams();
  return <Catalog categoryId={categoryId} />;
}
