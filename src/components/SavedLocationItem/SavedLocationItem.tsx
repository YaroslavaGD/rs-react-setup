import type { SavedLocation, Units, WeatherSnapshot } from '../../types/weather';
import {
  formatCoordinates,
  formatLocationHeader,
  formatTemperature,
  formatUpdatedTime,
  formatWindSpeed,
  getWeatherDescription,
} from '../../utils/weatherFormat';
import './SavedLocationItem.css';

const CLASSES = {
  item: 'saved-location-item',
  header: 'saved-location-item__header',

  place: 'saved-location-item__place',
  title: 'saved-location-item__title',
  coords: 'saved-location-item__coords tabular-nums',

  body: 'saved-location-item__body',
  metrics: 'saved-location-item__metrics',
  temperature: 'saved-location-item__temp tabular-nums',
  temperatureEmpty: 'saved-location-item__temp saved-location-item__temp--empty',
  wind: 'saved-location-item__wind',
  description: 'saved-location-item__description',
  stale: 'saved-location-item__stale tabular-nums',
  error: 'saved-location-item__error',
  srOnly: 'sr-only',
};

const FALLBACK_ERROR = 'Failed to update weather.';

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

interface MetricsProps {
  weather?: WeatherSnapshot;
  units: Units;
  error?: string;
}

function Metrics({ weather, units, error }: MetricsProps) {
  const description = weather ? getWeatherDescription(weather.code) : undefined;
  const isStale = Boolean(weather && error);

  return (
    <div className={CLASSES.body}>
      <div className={CLASSES.metrics}>
        {weather ? (
          <span className={CLASSES.temperature}>{formatTemperature(weather.tempC, units)}</span>
        ) : (
          <span className={CLASSES.temperatureEmpty}>
            <span aria-hidden="true">--</span>
            <span className={CLASSES.srOnly}>Temperature unavailable</span>
          </span>
        )}

        {description && <span className={CLASSES.description}>{description}</span>}

        {weather?.windSpeedKmh !== undefined && (
          <span className={CLASSES.wind}>{formatWindSpeed(weather.windSpeedKmh, units)}</span>
        )}

        {weather && isStale && (
          <span className={CLASSES.stale}>
            Cached ·{' '}
            <time dateTime={new Date(weather.fetchedAt).toISOString()}>
              {formatUpdatedTime(weather.fetchedAt)}
            </time>
          </span>
        )}

        {error && (
          <p className={CLASSES.error} role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export function SavedLocationItem({ location }: SavedLocationItemProps) {
  const { name, region, country, latitude, longitude, units, status, error, weather } = location;

  const titleText = formatLocationHeader(name, region, country);
  const coordinates = formatCoordinates(latitude, longitude);
  const isError = status === 'error';
  const errorMessage = isError ? error?.trim() || FALLBACK_ERROR : undefined;

  return (
    <article className={CLASSES.item} data-status={status}>
      <header className={CLASSES.header}>
        <Heading titleText={titleText} coordinates={coordinates} />
      </header>

      <Metrics weather={weather} units={units} error={errorMessage} />
    </article>
  );
}
