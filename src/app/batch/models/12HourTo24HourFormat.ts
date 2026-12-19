export function convert12HourTo24Hour(time12Hour: string) {
  const parts = time12Hour.split(/:| /);
  let hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  const amPm = parts[2].toLowerCase();
  if (amPm === 'pm' && hours !== 12) {
    hours += 12;
  } else if (amPm === 'am' && hours === 12) {
    hours = 0;
  }
  const hours24 = hours.toString().padStart(2, '0');
  const minutes24 = minutes.toString().padStart(2, '0');
  return `${hours24}:${minutes24}`;
}
