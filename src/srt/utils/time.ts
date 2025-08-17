export const date2ms = (time: string) => {
  if (!time || typeof time !== 'string') {
    return 0;
  }

  const parts = time.split(':');
  if (parts.length !== 3) {
    return 0;
  }

  const [hours, minutes, _seconds] = parts;
  const secondsParts = _seconds.split(',');
  if (secondsParts.length !== 2) {
    return 0;
  }

  const [seconds, milliseconds] = secondsParts;

  return (
    parseInt(hours) * 60 * 60 * 1000 +
    parseInt(minutes) * 60 * 1000 +
    parseInt(seconds) * 1000 +
    parseInt(milliseconds)
  );
};

export const ms2date = (ms: number) => {
  const hours = Math.floor(ms / (60 * 60 * 1000));
  const minutes = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
  const seconds = Math.floor((ms % (60 * 1000)) / 1000);
  const milliseconds = ms % 1000;

  return `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}:${seconds.toString().padStart(2, '0')},${milliseconds
    .toString()
    .padStart(3, '0')}`;
};

export const pit2ms = (pit: string) => {
  if (!pit || typeof pit !== 'string') {
    return [0, 0];
  }

  const parts = pit.split(' --> ');
  if (parts.length !== 2) {
    return [0, 0];
  }

  const [start, end] = parts;
  return [date2ms(start), date2ms(end)];
};

export const ms2pit = (ms: number[]) => {
  return `${ms2date(ms[0])} --> ${ms2date(ms[1])}`;
};
