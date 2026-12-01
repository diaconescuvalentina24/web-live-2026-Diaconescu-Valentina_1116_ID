export function transformTasks(tasks, options = {}) {
  // 1. Verificam daca datele primite sunt un tablou.
  if (!Array.isArray(tasks)) {
    throw new TypeError('tasks trebuie să fie un tablou');
  }

  // 2. Implicit, acceptam orice proprietar si orice estimare numerica.
  const { owner = null, minimumEstimate = -Infinity } = options;

  const selectedTasks = tasks
    // 3. FILTER - pastram doar sarcinile care respecta conditiile.
    .filter((task) =>
      task.status === 'open' &&
      task.estimate >= minimumEstimate &&
      (owner === null || task.owner === owner)
    )
    // 4. MAP - cream obiecte noi ca sa protejam datele originale.
    // Pastram doar campurile necesare si curatam titlul.
    .map((task) => ({
      id: task.id,
      title: task.title.trim(),
      owner: task.owner,
      estimate: task.estimate
    }))
    // 5. SORT - sortam descrescator dupa estimare.
    // La estimari egale, sortam crescator dupa ID.
    .sort((a, b) => b.estimate - a.estimate || a.id.localeCompare(b.id));

  // 6. Construim raportul final.
  return {
    // Lista sarcinilor selectate.
    tasks: selectedTasks,
    // Numarul sarcinilor selectate.
    count: selectedTasks.length,
    // REDUCE - calculam suma estimarilor.
    totalEstimate: selectedTasks.reduce((total, task) => total + task.estimate, 0),
    // SET elimina proprietarii duplicati, iar sort ii ordoneaza alfabetic.
    owners: [...new Set(selectedTasks.map((task) => task.owner))].sort()
  };
}
