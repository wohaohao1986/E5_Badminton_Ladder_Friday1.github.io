/**
 * app-groups.js - Groups Management Module
 * 
 * This module handles all group/grouping-related UI logic including:
 * - Group player selector modal
 * - Group size rearrangement UI with drag-and-drop
 * - Group size validation and submission
 * - Helper functions for group management
 * 
 * Note: Group generation/orchestration functions remain in app.js because
 * they coordinate with multiple other render functions (renderAdmin, renderMatch, renderScore).
 * 
 * Dependencies:
 * - api.js (for server calls)
 * - app.js (for shared state: data, CATEGORIES, getPlayerName, etc.)
 */

/**
 * Modal dialog for selecting/resetting players in a group
 * Returns promise that resolves with { groupId, playerIds } or null if cancelled
 * @param {Array} groups - Array of group objects
 * @returns {Promise<{groupId, playerIds} | null>}
 */
function showGroupPlayerSelector(groups) {
  return new Promise((resolve) => {
    const container = document.createElement('div');
    container.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 10000; overflow-y: auto;';
    
    const modal = document.createElement('div');
    modal.style.cssText = 'background: white; padding: 25px; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.2); max-width: 500px; width: 90%; margin: 20px auto;';
    
    const title = document.createElement('h3');
    title.textContent = '重置分组';
    title.style.cssText = 'margin-top: 0; margin-bottom: 20px; color: #333;';
    
    const groupLabel = document.createElement('div');
    groupLabel.textContent = '选择分组：';
    groupLabel.style.cssText = 'margin-bottom: 8px; font-size: 14px; color: #666; font-weight: bold;';
    
    const groupSelect = document.createElement('select');
    groupSelect.style.cssText = 'width: 100%; padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; margin-bottom: 20px;';
    groupSelect.innerHTML = '<option value="">-- 请选择 --</option>';
    
    groups.forEach(g => {
      const categoryName = window.CATEGORIES[g.category] || g.category;
      const option = document.createElement('option');
      option.value = g.id;
      option.textContent = `${categoryName} 第 ${g.level} 组`;
      groupSelect.appendChild(option);
    });
    
    const playersContainer = document.createElement('div');
    playersContainer.style.cssText = 'display: none; margin-bottom: 20px;';
    
    const playersLabel = document.createElement('div');
    playersLabel.textContent = '选择选手（未选择的选手将会被停用）：';
    playersLabel.style.cssText = 'margin-bottom: 10px; font-size: 14px; color: #666; font-weight: bold;';
    playersContainer.appendChild(playersLabel);
    
    const playersList = document.createElement('div');
    playersList.style.cssText = 'border: 1px solid #ddd; border-radius: 4px; padding: 10px; max-height: 300px; overflow-y: auto;';
    playersContainer.appendChild(playersList);
    
    groupSelect.addEventListener('change', () => {
      const selectedGroup = groups.find(g => g.id === groupSelect.value);
      
      if (selectedGroup) {
        playersList.innerHTML = '';
        selectedGroup.playerIds.forEach(playerId => {
          const playerName = window.getPlayerName(playerId);
          const checkboxDiv = document.createElement('div');
          checkboxDiv.style.cssText = 'margin-bottom: 10px; padding: 12px; display: flex; align-items: center; background: #fafafa; border: 1px solid #eee; border-radius: 4px; transition: all 0.2s ease; cursor: pointer;';
          
          checkboxDiv.addEventListener('mouseenter', () => {
            checkboxDiv.style.backgroundColor = '#f0f0f0';
            checkboxDiv.style.borderColor = '#4CAF50';
          });
          checkboxDiv.addEventListener('mouseleave', () => {
            checkboxDiv.style.backgroundColor = '#fafafa';
            checkboxDiv.style.borderColor = '#eee';
          });
          
          const checkbox = document.createElement('input');
          checkbox.type = 'checkbox';
          checkbox.id = `group-reset-player-${playerId}`;
          checkbox.value = playerId;
          checkbox.checked = true;
          checkbox.style.cssText = 'width: 18px; height: 18px; margin-right: 12px; cursor: pointer; accent-color: #4CAF50;';
          
          const label = document.createElement('label');
          label.textContent = playerName;
          label.style.cssText = 'font-size: 15px; font-weight: 500; cursor: pointer; flex: 1; color: #333;';
          label.htmlFor = checkbox.id;
          
          checkboxDiv.addEventListener('click', (e) => {
            if (e.target !== checkbox) {
              checkbox.checked = !checkbox.checked;
            }
          });
          
          checkboxDiv.appendChild(checkbox);
          checkboxDiv.appendChild(label);
          playersList.appendChild(checkboxDiv);
        });
        
        playersContainer.style.display = 'block';
      } else {
        playersContainer.style.display = 'none';
      }
    });
    
    const btnContainer = document.createElement('div');
    btnContainer.style.cssText = 'display: flex; gap: 10px; justify-content: flex-end;';
    
    const okBtn = document.createElement('button');
    okBtn.textContent = '确定';
    okBtn.style.cssText = 'padding: 8px 20px; background: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer;';
    okBtn.onclick = () => {
      const selectedGroupId = groupSelect.value;
      if (!selectedGroupId) {
        alert('请选择一个分组');
        return;
      }
      
      const selectedPlayerIds = Array.from(playersList.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value);
      
      if (selectedPlayerIds.length === 0) {
        alert('请至少选择一个选手');
        return;
      }
      
      document.body.removeChild(container);
      resolve({ groupId: selectedGroupId, playerIds: selectedPlayerIds });
    };
    
    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = '取消';
    cancelBtn.style.cssText = 'padding: 8px 20px; background: #f44336; color: white; border: none; border-radius: 4px; cursor: pointer;';
    cancelBtn.onclick = () => {
      document.body.removeChild(container);
      resolve(null);
    };
    
    btnContainer.appendChild(okBtn);
    btnContainer.appendChild(cancelBtn);
    
    modal.appendChild(title);
    modal.appendChild(groupLabel);
    modal.appendChild(groupSelect);
    modal.appendChild(playersContainer);
    modal.appendChild(btnContainer);
    container.appendChild(modal);
    document.body.appendChild(container);
  });
}

/**
 * Get current group sizes for a category
 * @param {string} category - Category key
 * @returns {Array<number>} Array of group sizes
 */
function getGroupSizes(category) {
  const catGroups = (window.data?.groups || []).filter(g => g.category === category).sort((a, b) => a.level - b.level);
  return catGroups.map(g => g.playerIds.length);
}

/**
 * Show modal for rearranging group sizes via drag-and-drop
 * @param {string} category - Category to rearrange
 */
function showRearrangeGroupsModal(category) {
  const currentSizes = getGroupSizes(category);
  
  let html = `
    <div class="modal-overlay" id="rearrangeModal">
      <div class="modal-content" style="max-width:500px;">
        <h2>重新排列 ${window.CATEGORIES[category]} 组人数</h2>
        <p>当前组人数: ${currentSizes.join(', ')}</p>
        <p style="color:#666;">拖拽调整组的顺序 (总人数: ${currentSizes.reduce((a,b)=>a+b,0)}人)</p>
        
        <div class="form-group">
          <div id="groupSizesList" style="display:flex; flex-wrap:wrap; gap:10px;">
    `;
  
  currentSizes.forEach((size, idx) => {
    html += `<div class="group-size-item" draggable="true" data-index="${idx}" style="padding:10px; background:#4CAF50; color:white; border-radius:5px; cursor:move;">
      ${size}人
    </div>`;
  });
  
  html += `
          </div>
        </div>
        
        <div style="margin-top:20px;">
          <button onclick="submitNewGroupSizes('${category}')" class="btn-primary">确认</button>
          <button onclick="closeRearrangeModal()" class="btn-secondary" style="margin-left:10px;">取消</button>
        </div>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', html);
  initDragAndDrop();
}

/**
 * Initialize drag-and-drop for group size rearrangement
 * Supports both mouse and touch events
 */
function initDragAndDrop() {
  const items = document.querySelectorAll('.group-size-item');
  let draggedItem = null;
  
  items.forEach(item => {
    // Mouse events
    item.addEventListener('dragstart', (e) => {
      draggedItem = item;
      item.style.opacity = '0.5';
    });
    
    item.addEventListener('dragend', (e) => {
      item.style.opacity = '1';
      draggedItem = null;
    });
    
    item.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (draggedItem && draggedItem !== item) {
        const allItems = Array.from(document.querySelectorAll('.group-size-item'));
        const draggedIdx = allItems.indexOf(draggedItem);
        const targetIdx = allItems.indexOf(item);
        
        if (draggedIdx < targetIdx) {
          item.parentNode.insertBefore(draggedItem, item.nextSibling);
        } else {
          item.parentNode.insertBefore(draggedItem, item);
        }
      }
    });

    // Touch events (mobile support)
    item.addEventListener('touchstart', (e) => {
      draggedItem = item;
      item.style.opacity = '0.5';
    });
    
    item.addEventListener('touchend', (e) => {
      item.style.opacity = '1';
      draggedItem = null;
    });

    item.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      const target = document.elementFromPoint(touch.clientX, touch.clientY);
      if (target && target.classList.contains('group-size-item') && target !== draggedItem) {
        const allItems = Array.from(document.querySelectorAll('.group-size-item'));
        const draggedIdx = allItems.indexOf(draggedItem);
        const targetIdx = allItems.indexOf(target);
        
        if (draggedIdx < targetIdx) {
          target.parentNode.insertBefore(draggedItem, target.nextSibling);
        } else {
          target.parentNode.insertBefore(draggedItem, target);
        }
      }
    });
  });
}

/**
 * Submit rearranged group sizes to server
 * Validates that total and individual group sizes are correct
 * @param {string} category - Category being rearranged
 */
async function submitNewGroupSizes(category) {
  const items = Array.from(document.querySelectorAll('.group-size-item'));
  const newSizes = items.map(item => {
    const text = item.textContent.trim();
    return parseInt(text);
  });
  
  const currentSizes = getGroupSizes(category);
  const totalCurrent = currentSizes.reduce((a, b) => a + b, 0);
  const totalNew = newSizes.reduce((a, b) => a + b, 0);
  
  if (totalNew !== totalCurrent) {
    alert(`总人数必须相同！当前: ${totalCurrent}人，新: ${totalNew}人`);
    return;
  }
  
  if (newSizes.some(s => s < 4 || s > 5)) {
    alert('每组必须是4-5人');
    return;
  }
  
  const rearrangeData = {
    category: category,
    newGroupSizes: newSizes,
    currentRound: window.data?.currentRound
  };
  
  try {
    const result = await window.updateDataToServer?.('/api/rearrangeGroups', rearrangeData);
    if (result && result.success) {
      alert('分组重新排列成功！');
      await window.syncDataFromServer?.();
      if (window.renderMatch) window.renderMatch();
      closeRearrangeModal();
      if (window.renderAdmin) window.renderAdmin();
    } else {
      alert('重新排列失败：' + (result?.message || '未知错误'));
    }
  } catch (error) {
    console.error('Error:', error);
    alert('提交失败！');
  }
}

/**
 * Close the rearrange groups modal
 */
function closeRearrangeModal() {
  const modal = document.getElementById('rearrangeModal');
  if (modal) modal.remove();
}
