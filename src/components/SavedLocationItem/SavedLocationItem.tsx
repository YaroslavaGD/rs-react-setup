import type { SavedLocation } from '../../types/weather';
import { formatCoordinates, formatLocationHeader } from '../../utils/weatherFormat';
import './SavedLocationItem.css';

const CLASSES = {
  item: 'saved-location-item',
  header: 'saved-location-item__header',
  place: 'saved-location-item__place',
  title: 'saved-location-item__title',
  coords: 'saved-location-item__coords tabular-nums',
};

interface SavedLocationItemProps {
  location: SavedLocation;
}

interface HeadingProps {
  titleText: string;
  coordinates: string;
}

function Heading({ titleText, coordinates }: HeadingProps) {
  return (
    <div className={CLASSES.place}>
      <h3 className={CLASSES.title}>{titleText}</h3>
      <p className={CLASSES.coords}>{coordinates}</p>
    </div>
  );
}

export function SavedLocationItem({ location }: SavedLocationItemProps) {
  const { name, region, country, latitude, longitude, status } = location;

  const titleText = formatLocationHeader(name, region, country);
  const coordinates = formatCoordinates(latitude, longitude);

  return (
    <article className={CLASSES.item} data-status={status}>
      <header className={CLASSES.header}>
        <Heading titleText={titleText} coordinates={coordinates} />
      </header>
    </article>
  );
}
