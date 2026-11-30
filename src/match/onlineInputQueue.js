export function createOnlineActionQueue(limit=32){
 const queue=[];
 return {
  add(input,events){for(const action of events)if(queue.length<limit)queue.push({action,input:{...input}});},
  take(input,seq){const event=queue.shift();return {...input,...(event?.input||{}),seq,actions:event?[event.action]:[]};},
 };
}
