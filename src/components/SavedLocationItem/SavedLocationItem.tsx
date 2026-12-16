import type { SavedLocation, Status, Units, WeatherSnapshot } from '../../types/weather';
import {
  formatCoordinates,
  formatLocationHeader,
  formatTemperature,
  formatUpdatedTime,
  formatWindSpeed,
  getBrickKind,
  getWeatherDescription,
} from '../../utils/weatherFormat';
import { BrickIcon } from '../BrickIcon/BrickIcon';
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
  descriptionOffline: 'saved-location-item__description--offline',
  stale: 'saved-location-item__stale tabular-nums',
  meta: 'saved-location-item__meta',
  error: 'saved-location-item__error',
  srOnly: 'sr-only',
  actions: 'saved-location-item__actions',
  button: 'saved-location-item__button',
  buttonPrimary: 'saved-location-item__button--primary',
};

const FALLBACK_ERROR = 'Failed to update weather.';

interface SavedLocationItemProps {
  location: SavedLocation;
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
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
  status: Status;
  error?: string;
}

function Metrics({ weather, units, status, error }: MetricsProps) {
  const emptyLabel = status === 'error' ? 'Offline' : 'Awaiting reading';
  const label = weather ? getWeatherDescription(weather.code) : emptyLabel;
  const isOffline = !weather && status === 'error';
  const isStale = weather !== undefined && (error !== undefined || status === 'loading');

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

        <span
          className={
            isOffline ? `${CLASSES.description} ${CLASSES.descriptionOffline}` : CLASSES.description
          }
        >
          {label}
        </span>

        {(weather?.windSpeedKmh !== undefined || isStale) && (
          <div className={CLASSES.meta}>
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
          </div>
        )}
      </div>
    </div>
  );
}

interface ActionsProps {
  locationId: string;
  accessibleName: string;
  isLoading: boolean;
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}

function Actions({ locationId, accessibleName, isLoading, onRefetch, onRemove }: ActionsProps) {
  const refetchLabel = isLoading ? 'Refetching' : 'Refetch';

  return (
    <footer className={CLASSES.actions}>
      <button
        type="button"
        className={`${CLASSES.button} ${CLASSES.buttonPrimary}`}
        aria-disabled={isLoading}
        aria-label={`${refetchLabel} ${accessibleName}`}
        onClick={() => {
          if (!isLoading) onRefetch(locationId);
        }}
      >
        {refetchLabel}
      </button>

      <button
        type="button"
        className={CLASSES.button}
        aria-label={`Remove ${accessibleName}`}
        onClick={() => onRemove(locationId)}
      >
        Remove
      </button>
    </footer>
  );
}

export function SavedLocationItem({ location, onRefetch, onRemove }: SavedLocationItemProps) {
  const { id, name, region, country, latitude, longitude, units, status, error, weather } =
    location;

  const titleText = formatLocationHeader(name, region, country);
  const coordinates = formatCoordinates(latitude, longitude);
  const isError = status === 'error';
  const errorMessage = isError ? error?.trim() || FALLBACK_ERROR : undefined;
  const accessibleName = [name, region, country].filter(Boolean).join(', ');
  const isStale = Boolean(weather && errorMessage);

  return (
    <article
      className={CLASSES.item}
      data-status={status}
      data-stale={isStale ? 'true' : undefined}
    >
      <BrickIcon kind={getBrickKind(weather, status)} />

      <header className={CLASSES.header}>
        <Heading titleText={titleText} coordinates={coordinates} />
      </header>

      <Metrics weather={weather} units={units} status={status} error={errorMessage} />
      {error && (
        <p className={CLASSES.error} role="alert">
          {errorMessage}
        </p>
      )}
      <Actions
        locationId={id}
        accessibleName={accessibleName}
        isLoading={status === 'loading'}
        onRefetch={onRefetch}
        onRemove={onRemove}
      />
    </article>
  );
}
