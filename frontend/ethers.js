import React,  {useEffect,useState} from 'react';
import {ethers} from 'ethers';

const Blockchain=()=>{
    const[account,setAccount]=useState(null);
    const[balance,setBalance]=useState(null);
    const[provier,serProvider]=useState(null);

    useEffect(()=>{
        if(window.etherium){
           
            const ethProvider=new ethers.proviers.Web3Provider(window.etherium);
            setProvider=(ethProvider);

            window.etherium.request({method:'eth_requestAccounts'})
            .then(account=>{
                setAccount(account[0]);
                ethProvider.getBalance(account[0]).then(balance=>{
                    setBalance(ethers.formatEther(balance));
                });
            })
            .catch(error=>{
                console.error("Error connecting metamask",error);
            });
        }else{
            console.error("Metamask not installed");
        }
    },[]);

    return (
        <div>
            <h2>Etherium account</h2>
            {
                account?(
                    <>
                    <p>Account:{account}</p>
                    <p>Balance:{balance}ETH</p>
                    </>
                ):(
                    <p>Connet to metamask get info</p>
                )
            }
        </div>
    );
};
export default Blockchain