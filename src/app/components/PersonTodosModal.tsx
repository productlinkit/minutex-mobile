import React, { useState } from 'react';
import { Icons } from './Icons';

interface Todo {
  id: string;
  text: string;
  done: boolean;
  dueDate: string;
}

interface PersonTodosModalProps {
  isOpen: boolean;
  onClose: () => void;
  personName: string;
  todos: Todo[];
  onSave: (todos: Todo[]) => void;
  /** Rename this person everywhere in the meeting (speakers only) */
  onRenamePerson?: () => void;
}

export function PersonTodosModal({ isOpen, onClose, personName, todos, onSave, onRenamePerson }: PersonTodosModalProps) {
  const [todoList, setTodoList] = useState<Todo[]>(todos);
  const [isAdding, setIsAdding] = useState(false);
  const [newTodoText, setNewTodoText] = useState('');
  const [newTodoDueDate, setNewTodoDueDate] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(todoList);
    onClose();
  };

  const toggleTodo = (id: string) => {
    setTodoList(todoList.map(todo => 
      todo.id === id ? { ...todo, done: !todo.done } : todo
    ));
  };

  const updateTodo = (id: string, field: keyof Todo, value: any) => {
    setTodoList(todoList.map(todo => 
      todo.id === id ? { ...todo, [field]: value } : todo
    ));
  };

  const deleteTodo = (id: string) => {
    setTodoList(todoList.filter(todo => todo.id !== id));
  };

  const addTodo = () => {
    if (newTodoText.trim()) {
      const newTodo: Todo = {
        id: Date.now().toString(),
        text: newTodoText,
        done: false,
        dueDate: newTodoDueDate || new Date().toISOString().slice(0, 16)
      };
      setTodoList([...todoList, newTodo]);
      setNewTodoText('');
      setNewTodoDueDate('');
      setIsAdding(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm">
      <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] w-full max-w-2xl max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-white/20 flex flex-col">
        <div className="p-6 border-b border-blue-50/50 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-blue-100 to-white rounded-xl text-[#0061FF] shadow-sm">
              <Icons.CheckCircle2 size={20} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800">
                {onRenamePerson ? (
                  <button
                    type="button"
                    onClick={onRenamePerson}
                    aria-label={`${personName}, rename`}
                    className="underline decoration-dotted decoration-slate-400 underline-offset-4 hover:text-[#0061FF]"
                  >
                    {personName}
                  </button>
                ) : (
                  personName
                )}
                's Tasks
              </h3>
              <p className="text-sm text-slate-500">{todoList.length} task{todoList.length !== 1 ? 's' : ''} • {todoList.filter(t => t.done).length} completed</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 hover:bg-blue-50 p-2 rounded-full transition-colors"
          >
            <Icons.X size={22} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <div className="space-y-3 mb-4">
            {todoList.map((todo) => (
              <div 
                key={todo.id} 
                className={`p-4 rounded-xl border transition-all ${
                  todo.done 
                    ? 'bg-gray-50 border-gray-100 opacity-60' 
                    : 'bg-white border-slate-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className={`mt-1 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                      todo.done
                        ? 'bg-[#0061FF] border-[#0061FF]'
                        : 'border-gray-300 hover:border-[#0061FF]'
                    }`}
                  >
                    {todo.done && <Icons.Check size={14} className="text-white" />}
                  </button>
                  
                  <div className="flex-1">
                    <input
                      type="text"
                      value={todo.text}
                      onChange={(e) => updateTodo(todo.id, 'text', e.target.value)}
                      className={`w-full mb-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100/50 focus:border-blue-300 transition-all ${
                        todo.done ? 'line-through text-gray-500' : 'text-slate-800'
                      }`}
                      placeholder="Task description..."
                    />
                    
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <Icons.Clock size={14} className="text-slate-400" />
                        <input
                          type="datetime-local"
                          value={todo.dueDate}
                          onChange={(e) => updateTodo(todo.id, 'dueDate', e.target.value)}
                          className="text-xs px-2 py-1 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100/50 focus:border-blue-300 transition-all"
                        />
                      </div>
                      
                      <button
                        onClick={() => deleteTodo(todo.id)}
                        className="ml-auto p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Icons.Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {isAdding ? (
            <div className="p-4 border-2 border-dashed border-[#bfdbfe] bg-[#eff6ff] rounded-xl">
              <input 
                type="text" 
                value={newTodoText}
                onChange={(e) => setNewTodoText(e.target.value)}
                placeholder="Enter task description..."
                className="w-full mb-3 px-3 py-2 bg-white border border-blue-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100/50"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') addTodo();
                  if (e.key === 'Escape') setIsAdding(false);
                }}
              />
              
              <div className="flex items-center gap-2 mb-3">
                <Icons.Clock size={14} className="text-slate-400" />
                <input
                  type="datetime-local"
                  value={newTodoDueDate}
                  onChange={(e) => setNewTodoDueDate(e.target.value)}
                  className="text-xs px-2 py-1.5 bg-white border border-blue-200 rounded-lg focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button 
                  onClick={() => setIsAdding(false)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-700 px-3 py-1.5"
                >
                  Cancel
                </button>
                <button 
                  onClick={addTodo}
                  disabled={!newTodoText.trim()}
                  className="text-xs font-bold text-white bg-[#0061FF] hover:bg-blue-600 px-4 py-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add Task
                </button>
              </div>
            </div>
          ) : (
            <button 
              onClick={() => setIsAdding(true)}
              className="w-full py-3 flex items-center justify-center gap-2 text-sm font-bold text-[#1e40af] hover:bg-[#eff6ff] rounded-xl transition-colors border-2 border-dashed border-[#bfdbfe] hover:border-[#60a5fa]"
            >
              <Icons.Plus size={16} />
              Add Task
            </button>
          )}
        </div>

        <div className="p-6 border-t border-blue-50/50 flex items-center justify-end gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2.5 text-sm font-bold bg-gradient-to-r from-[#0061FF] to-[#3B82F6] text-white rounded-xl hover:shadow-lg hover:shadow-[#0061FF]/15 hover:-translate-y-0.5 transition-all"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
