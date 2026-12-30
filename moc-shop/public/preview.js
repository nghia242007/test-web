'use strict';
const updates = new EventSource('/__preview/events');
let currentRevision;
updates.onmessage = ({data}) => {
  if (currentRevision && currentRevision !== data) location.reload();
  currentRevision = data;
};
