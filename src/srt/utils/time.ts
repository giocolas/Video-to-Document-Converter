export const date2ms = (time: string) => {
  const [hours, minutes, _seconds] = time.split(':');
  const [seconds, milliseconds] = _seconds.split(',');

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
  const [start, end] = pit.split(' --> ');
  return [date2ms(start), date2ms(end)];
};

export const ms2pit = (ms: number[]) => {
  return `${ms2date(ms[0])} --> ${ms2date(ms[1])}`;
};
